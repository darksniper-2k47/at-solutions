// GET    /api/products  -> list (public, used by the admin page)
// POST   /api/products  -> add a laptop  { name, note, price, imageBase64, imageName }
// PATCH  /api/products  -> { id, status: '' | 'sold' | 'hidden' }
// DELETE /api/products?id=xxx -> remove a laptop and its photo
//
// Writes commit to GitHub, which triggers a Vercel redeploy of the live site.

import { checkAuth, readJson, writeFile, deleteFile, slugify } from './_github.js';

const PRODUCTS_PATH = 'data/products.json';

export const config = {
  api: { bodyParser: { sizeLimit: '10mb' } } // photos come in as base64
};

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { data } = await readJson(PRODUCTS_PATH);
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      checkAuth(req);

      const { name, note, price, imageBase64, imageName } = req.body || {};

      if (!name || !name.trim()) {
        return res.status(400).json({ error: 'Please enter the laptop name.' });
      }

      if (!imageBase64) {
        return res.status(400).json({ error: 'Please choose a photo.' });
      }

      const { data: products, sha } = await readJson(PRODUCTS_PATH);

      // Unique id even if two laptops share a name
      const base = slugify(name);
      let id = base;
      let n = 2;
      while (products.some((p) => p.id === id)) id = `${base}-${n++}`;

      // Keep the original extension so the browser serves the right type
      const ext = (imageName || '').split('.').pop().toLowerCase();
      const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg';
      const imagePath = `assets/uploads/${id}.${safeExt}`;

      await writeFile({
        path: imagePath,
        contentBase64: imageBase64,
        message: `Add photo for ${name}`
      });

      products.unshift({
        id,
        name: name.trim(),
        note: (note || '').trim(),
        price: (price || '').trim(),
        image: imagePath
      });

      await writeFile({
        path: PRODUCTS_PATH,
        text: JSON.stringify(products, null, 2) + '\n',
        message: `Add laptop: ${name}`,
        sha
      });

      return res.status(200).json({ ok: true, product: products[0] });
    }

    if (req.method === 'PATCH') {
      checkAuth(req);

      const { id, status } = req.body || {};
      if (!['', 'sold', 'hidden'].includes(status)) {
        return res.status(400).json({ error: 'Unknown status.' });
      }

      const { data: products, sha } = await readJson(PRODUCTS_PATH);
      const target = products.find((p) => p.id === id);

      if (!target) return res.status(404).json({ error: 'Laptop not found.' });

      await writeFile({
        path: PRODUCTS_PATH,
        text: JSON.stringify(products.map((p) => (p.id === id ? { ...p, status } : p)), null, 2) + '\n',
        message: `Mark ${target.name}: ${status || 'available'}`,
        sha
      });

      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      checkAuth(req);

      const id = req.query.id;
      if (!id) return res.status(400).json({ error: 'Missing id.' });

      const { data: products, sha } = await readJson(PRODUCTS_PATH);
      const target = products.find((p) => p.id === id);

      if (!target) return res.status(404).json({ error: 'Laptop not found.' });

      await writeFile({
        path: PRODUCTS_PATH,
        text: JSON.stringify(products.filter((p) => p.id !== id), null, 2) + '\n',
        message: `Remove laptop: ${target.name}`,
        sha
      });

      // Only uploaded photos get deleted; the original site photos stay put
      if (target.image && target.image.startsWith('assets/uploads/')) {
        await deleteFile({
          path: target.image,
          message: `Remove photo for ${target.name}`
        });
      }

      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
}
