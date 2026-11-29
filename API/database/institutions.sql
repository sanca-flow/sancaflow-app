-- Apêndice E. UUIDs correspondem aos identificadores já usados pela API.
-- As tabelas do catálogo original continuam atendendo às versões instaladas.
BEGIN;
SELECT pg_advisory_xact_lock(40291129);

ALTER TABLE activities ADD COLUMN IF NOT EXISTS minimum_age SMALLINT CHECK (minimum_age BETWEEN 0 AND 130);

CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS instituicoes (
  id UUID PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
  nome VARCHAR(255) NOT NULL,
  tipo VARCHAR(255),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS locais (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instituicao_id UUID NOT NULL REFERENCES instituicoes(id) ON DELETE CASCADE,
  nome VARCHAR(255) NOT NULL,
  endereco VARCHAR(255) NOT NULL,
  cidade VARCHAR(255),
  capacidade INTEGER CHECK (capacidade IS NULL OR capacidade >= 0),
  UNIQUE (instituicao_id, endereco),
  UNIQUE (id, instituicao_id)
);
CREATE TABLE IF NOT EXISTS atividades (
  id UUID PRIMARY KEY REFERENCES activities(id) ON DELETE CASCADE,
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT,
  data_atividade TIMESTAMP,
  status VARCHAR(255) NOT NULL,
  instituicao_id UUID NOT NULL REFERENCES instituicoes(id) ON DELETE CASCADE,
  local_id UUID NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (local_id, instituicao_id) REFERENCES locais(id, instituicao_id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS participantes_atividade (
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  atividade_id UUID NOT NULL REFERENCES atividades(id) ON DELETE CASCADE,
  data_inscricao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (usuario_id, atividade_id)
);
CREATE TABLE IF NOT EXISTS organizadores_atividade (
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  atividade_id UUID NOT NULL REFERENCES atividades(id) ON DELETE CASCADE,
  PRIMARY KEY (usuario_id, atividade_id)
);
CREATE INDEX IF NOT EXISTS atividades_instituicao_data_idx ON atividades(instituicao_id, data_atividade);
CREATE INDEX IF NOT EXISTS participantes_atividade_idx ON participantes_atividade(atividade_id);

ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE instituicoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE locais ENABLE ROW LEVEL SECURITY;
ALTER TABLE atividades ENABLE ROW LEVEL SECURITY;
ALTER TABLE participantes_atividade ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizadores_atividade ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION sancaflow_sync_usuario() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $function$
BEGIN
  INSERT INTO usuarios (id, nome, email, criado_em)
    VALUES (NEW.id, NEW.name, NEW.email, NEW.created_at)
    ON CONFLICT (id) DO UPDATE SET nome = EXCLUDED.nome, email = EXCLUDED.email;
  IF NEW.role = 'institution' THEN
    INSERT INTO instituicoes (id, nome, criado_em)
      VALUES (NEW.id, NEW.name, NEW.created_at)
      ON CONFLICT (id) DO UPDATE SET nome = EXCLUDED.nome;
  END IF;
  RETURN NEW;
END
$function$;
DROP TRIGGER IF EXISTS sancaflow_usuario_sync ON users;
CREATE TRIGGER sancaflow_usuario_sync AFTER INSERT OR UPDATE OF name, email, role ON users
FOR EACH ROW EXECUTE FUNCTION sancaflow_sync_usuario();

CREATE OR REPLACE FUNCTION sancaflow_sync_atividade() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $function$
DECLARE linked_local UUID;
DECLARE time_text TEXT;
BEGIN
  IF NEW.type NOT IN ('Atividades', 'Parques') OR
      NOT EXISTS (SELECT 1 FROM instituicoes WHERE id = NEW.owner_id) THEN
    IF TG_OP = 'UPDATE' THEN DELETE FROM atividades WHERE id = NEW.id; END IF;
    RETURN NEW;
  END IF;

  INSERT INTO locais (instituicao_id, nome, endereco, cidade, capacidade)
    VALUES (NEW.owner_id, CASE WHEN NEW.type = 'Parques' THEN NEW.title ELSE NEW.address END,
      NEW.address, 'São Caetano do Sul', NULL)
    ON CONFLICT (instituicao_id, endereco) DO UPDATE
      SET nome = CASE WHEN NEW.type = 'Parques' THEN EXCLUDED.nome ELSE locais.nome END
    RETURNING id INTO linked_local;

  IF NEW.type = 'Parques' THEN
    IF TG_OP = 'UPDATE' THEN DELETE FROM atividades WHERE id = NEW.id; END IF;
    RETURN NEW;
  END IF;

  time_text := substring(NEW.time FROM '^([01][0-9]:[0-5][0-9]|2[0-3]:[0-5][0-9])');
  INSERT INTO atividades (id, titulo, descricao, data_atividade, status, instituicao_id, local_id, criado_em)
    VALUES (NEW.id, NEW.title, NEW.description, NEW.date + COALESCE(time_text::time, TIME '00:00'),
      'publicada', NEW.owner_id, linked_local, NEW.created_at)
    ON CONFLICT (id) DO UPDATE SET titulo = EXCLUDED.titulo, descricao = EXCLUDED.descricao,
      data_atividade = EXCLUDED.data_atividade, instituicao_id = EXCLUDED.instituicao_id, local_id = EXCLUDED.local_id;

  IF TG_OP = 'UPDATE' AND OLD.owner_id <> NEW.owner_id THEN
    DELETE FROM organizadores_atividade WHERE atividade_id = NEW.id AND usuario_id = OLD.owner_id;
  END IF;
  INSERT INTO organizadores_atividade (usuario_id, atividade_id)
    VALUES (NEW.owner_id, NEW.id) ON CONFLICT DO NOTHING;
  RETURN NEW;
END
$function$;
DROP TRIGGER IF EXISTS sancaflow_atividade_sync ON activities;
CREATE TRIGGER sancaflow_atividade_sync AFTER INSERT OR UPDATE OF owner_id, type, title, description, date, time, address ON activities
FOR EACH ROW EXECUTE FUNCTION sancaflow_sync_atividade();

CREATE OR REPLACE FUNCTION sancaflow_sync_participante() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $function$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM participantes_atividade WHERE usuario_id = OLD.user_id AND atividade_id = OLD.activity_id;
    RETURN OLD;
  END IF;
  IF NEW.status = 'active' AND EXISTS (SELECT 1 FROM atividades WHERE id = NEW.activity_id) THEN
    INSERT INTO participantes_atividade (usuario_id, atividade_id, data_inscricao)
      VALUES (NEW.user_id, NEW.activity_id, NEW.created_at) ON CONFLICT DO NOTHING;
  ELSE
    DELETE FROM participantes_atividade WHERE usuario_id = NEW.user_id AND atividade_id = NEW.activity_id;
  END IF;
  RETURN NEW;
END
$function$;
DROP TRIGGER IF EXISTS sancaflow_participante_sync ON enrollments;
CREATE TRIGGER sancaflow_participante_sync AFTER INSERT OR UPDATE OF status OR DELETE ON enrollments
FOR EACH ROW EXECUTE FUNCTION sancaflow_sync_participante();

UPDATE users SET name = name WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE usuarios.id = users.id)
  OR (role = 'institution' AND NOT EXISTS (SELECT 1 FROM instituicoes WHERE instituicoes.id = users.id));
UPDATE activities SET title = title WHERE type = 'Atividades'
  AND NOT EXISTS (SELECT 1 FROM atividades WHERE atividades.id = activities.id)
  AND EXISTS (SELECT 1 FROM instituicoes WHERE instituicoes.id = activities.owner_id);
UPDATE activities SET title = title WHERE type = 'Parques'
  AND NOT EXISTS (SELECT 1 FROM locais WHERE locais.instituicao_id = activities.owner_id AND locais.endereco = activities.address)
  AND EXISTS (SELECT 1 FROM instituicoes WHERE instituicoes.id = activities.owner_id);
UPDATE enrollments SET status = status WHERE status = 'active'
  AND EXISTS (SELECT 1 FROM atividades WHERE atividades.id = enrollments.activity_id)
  AND NOT EXISTS (SELECT 1 FROM participantes_atividade WHERE usuario_id = enrollments.user_id AND atividade_id = enrollments.activity_id);
COMMIT;
