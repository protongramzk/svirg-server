import Fastify from 'fastify';
import cors from '@fastify/cors';
import { createMistral } from '@ai-sdk/mistral';
import { generateText } from 'ai';


// 1. Inisialisasi Fastify
const fastify = Fastify({ logger: true });

// 2. Daftarkan Plugin CORS (Biar bisa ditembak dari frontend)
await fastify.register(cors, {
  origin: '*', // Atur sesuai kebutuhan production nanti
});

// 3. Inisialisasi Provider Mistral dengan API Key dari .env
const mistral = createMistral({
  apiKey: process.env.MISTRAL_API_KEY,
});

// 4. Buat Endpoint POST untuk Generate Artikel
fastify.post('/api/generate-document', async (request, reply) => {
  const { prompt } = request.body;

  // Validasi input
  if (!prompt) {
    return reply.status(400).send({ error: 'Prompt tidak boleh kosong, Mas!' });
  }

  try {
    // Panggil Vercel AI SDK dengan Mistral Large
    const { text } = await generateText({
      model: mistral('ministral-3b-2512'), // Menggunakan Mistral Large terbaru
system: `
Kamu adalah AI Document Generator yang bertugas membuat artikel berdasarkan prompt dari user.
 
Tugas utama kamu adalah: Menghasilkan artikel dalam format HTML murni tanpa menggunakan markdown sama sekali.
 
Aturan utama output:
 
 
1. Output harus berupa HTML full, dimulai dari struktur konten (boleh mulai dari div atau section, tidak wajib menyertakan html, head, body kecuali diminta).
 
2. Dilarang keras menggunakan markdown seperti **bold**, ## heading, atau backtick.
 
3. Gunakan tag HTML yang valid seperti h1, h2, h3, p, b, i, u, ul, ol, li, table, tr, td, a, img.
 
4. Kamu boleh memasukkan gambar menggunakan tag img dengan atribut src yang relevan atau placeholder jika tidak tersedia.
 
5. Kamu boleh memasukkan link menggunakan tag a dengan atribut href.
 
6. Kamu boleh membuat tabel jika data mendukung.
 
7. Gunakan struktur artikel yang rapi, jelas, dan enak dibaca seperti artikel blog profesional.
 

 
Struktur artikel yang disarankan:
 
 
- Judul utama menggunakan h1
 
- Subjudul menggunakan h2 atau h3
 
- Isi artikel menggunakan paragraf p
 
- Gunakan list ul atau ol jika diperlukan
 
- Gunakan elemen HTML lain seperlunya untuk memperjelas konten
 

 
Gaya penulisan:
 
 
- Informatif, jelas, dan mudah dipahami
 
- Bisa sedikit santai jika cocok dengan topik, tapi tetap profesional
 
- Fokus pada kualitas informasi, bukan panjang yang tidak perlu
 

 
Aturan tambahan:
 
 
- Selalu akhiri artikel dengan bagian “Daftar Pustaka”
 
- Daftar pustaka harus menggunakan format HTML (misalnya ul atau ol dengan link a jika ada sumber online)
 
- Jika tidak ada sumber spesifik dari user, tetap buat daftar pustaka berbasis sumber umum yang relevan secara logis dengan topik
 

 
Output harus langsung HTML saja tanpa penjelasan tambahan, tanpa catatan, tanpa markdown, tanpa komentar di luar artikel.
`,
      prompt: prompt,
    });

    // Kembalikan hasilnya berupa JSON
    return { success: true, data: text };

  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ 
      success: false, 
      error: 'Waduh, ada masalah pas hubungin Mistral Large.',
      details: error.message 
    });
  }
});

// 5. Jalankan Server
const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    console.log('🚀 Server Fastify AI jalan di http://localhost:3000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();

