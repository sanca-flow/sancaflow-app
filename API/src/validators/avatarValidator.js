const { z } = require('zod');
const { decodeStoredImage } = require('../utils/storedImage');

function imageValidator(maxMb) {
  const maxBytes = maxMb * 1_000_000;
  const maxEncodedLength = 4 * Math.ceil(maxBytes / 3);
  return z.string().max(maxEncodedLength + 32).refine((value) => {
    if (/^https?:\/\//i.test(value) && value.length <= 2048) {
      try { return Boolean(new URL(value).hostname); } catch { return false; }
    }
    return Boolean(decodeStoredImage(value, maxBytes));
  }, 'Selecione uma imagem JPEG, PNG, WEBP ou GIF de até ' + maxMb + ' MB.');
}

module.exports = { avatarUrl: imageValidator(5), imageValidator };
