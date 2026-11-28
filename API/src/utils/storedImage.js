const HttpError = require('./httpError');
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const jpegSignature = Buffer.from([255, 216, 255]);

function decodeStoredImage(value, maxBytes = 20_000_000) {
  if (typeof value !== 'string') return null;
  const match = /^data:image\/(jpeg|png|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return null;
  const [, format, encoded] = match;
  if (encoded.length > 4 * Math.ceil(maxBytes / 3) || encoded.length % 4 !== 0) return null;
  const bytes = Buffer.from(encoded, 'base64');
  if (bytes.length > maxBytes || bytes.toString('base64') !== encoded) return null;

  const valid = {
    jpeg: () => bytes.subarray(0, 3).equals(jpegSignature),
    png: () => bytes.subarray(0, 8).equals(pngSignature),
    gif: () => /^GIF8[79]a$/.test(bytes.toString('ascii', 0, 6)),
    webp: () => bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP',
  };
  return valid[format]() ? { format, bytes } : null;
}

function sendStoredImage(res, value, isPublic = false) {
  const image = decodeStoredImage(value, isPublic ? 20_000_000 : 5_000_000);
  if (!image) throw new HttpError(404, 'Imagem não encontrada.', 'IMAGE_NOT_FOUND');
  res.set('Cache-Control', isPublic ? 'public, max-age=3600' : 'private, no-store');
  if (isPublic) res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  res.type('image/' + image.format).send(image.bytes);
}

module.exports = { decodeStoredImage, sendStoredImage };
