// Semua teks web. Kunci di `en` dan `id` harus sama.
const en = {
  description: 'A two-storey flat-roof villa in 3D that opens layer by layer as you scroll.',
  nav: { label: 'Main', plan: 'Floor plan', section: 'Section', materials: 'Materials', engineer: 'Engineers', download: 'Download' },
  rotate: 'Rotate the villa model',
  caps: [
    ['A villa that opens layer by layer.', 'Scroll from the last of the night to midday.'],
    ['Upstairs is for rest.', 'Two bedrooms and a study that opens onto the roof terrace.'],
    ['Downstairs is for company.', 'Living room, dining table and kitchen share one open space.'],
    ['Everything slides back.', 'Two floors, a terrace and a roof, in one quiet stack.'],
    ['Then it is noon.', 'The sun stands high and the shadows are at their shortest.'],
    ['The floor plan.', 'Seen from above, with the front at the bottom.'],
  ],
  // [nama ruang, perabot]
  rooms: {
    terrace: ['Roof terrace', 'Sun loungers'], study: ['Study', 'Bookshelf'], kids: ["Kids' bedroom", 'Single bed'], main: ['Main bedroom', 'Double bed'],
    kitchen: ['Kitchen', 'Island'], bath: ['Bathroom', 'Glass shower'], living: ['Living room', 'L-shaped sofa'], dining: ['Dining', 'Table for four'],
  },
  plan: {
    label: "Floor plan of both levels. Ground floor: kitchen, living room, stairs, bathroom, dining area and carport. Upper floor: roof terrace, study, kids' bedroom and main bedroom.",
    bath: 'Bath', stairs: 'Stairs', carport: 'Carport', deck: 'Deck',
    ground: 'Ground floor', groundNote: 'One open space, bathroom 2.3 × 2.3 m',
    upper: 'Upper floor', upperNote: "Main bedroom 4.3 × 3.9 m, kids' bedroom 4.3 × 3.3 m",
  },
  cut: {
    title: 'Cut in half.', text: 'The same house, sliced through the living room. The upper floor extends 3 metres to the side and becomes the carport roof.',
    alt: 'Section through the house: living room, kitchen, stairs and dining area on the ground floor; roof terrace, study and bedroom above; carport on the right',
    height: '6.7 m',
    nums: [['140 m²', 'Floor area, two levels'], ['281 m²', 'Plot, 18 × 15.6 m'], ['26 m²', 'Roof terrace'], ['2', 'Bedrooms']],
  },
  light: {
    title: 'Shadows do the decorating.', text: 'The treads are fixed straight to the wall, so each one casts its own shadow. Upstairs, the timber screen does the same across the study floor.',
    stairs: 'Floating timber stairs casting slanted shadows on the wall', study: 'Study with striped shadows from the timber screen across the floor',
  },
  living: { text: 'Living room, kitchen and stairs share a single space.', alt: 'Living room with a grey L-shaped sofa, a garden window, the kitchen behind and timber stairs on the right' },
  mats: {
    title: 'Four materials, used throughout.', alt: 'Front of the villa in daylight: timber screens, timber door, plaster walls, concrete path and large windows',
    list: [['Plaster', 'Walls inside and out, left plain so the light can be seen.'], ['Timber', 'Front door, deck, stairs and the screen on the facade.'], ['Concrete', 'Foundations, driveway and the path to the door.'], ['Glass', 'Tall windows and the terrace balustrade.']],
  },
  crew: {
    title: 'Meet our engineers.', text: 'A house that looks light still has to stand firm. These three parts took our civil engineers the most calculation.',
    alt: 'Five engineers in safety helmets and high-visibility vests, arms crossed',
    list: [['Upper floor', 'Extends 3 metres over the carport, with loads that must reach the foundations.'], ['Stairs', 'Each tread is held by the wall on one side only.'], ['Roof terrace', '26 m² that carries people, planters and rainwater.']],
  },
  end: { title: 'Take the villa home.', text: 'The full 3D model, furniture included, as a GLB file (590 KB).', button: 'Download 3D model', back: 'Back to night', alt: 'The villa at night with warm light in the windows' },
  footer: { text: 'Two storeys, one flat roof, and a full day inside.', label: 'Footer' },
};

const id = {
  description: 'Vila dua lantai beratap datar dalam 3D yang terbuka lapis demi lapis saat Anda menggulir.',
  nav: { label: 'Utama', plan: 'Denah', section: 'Potongan', materials: 'Bahan', engineer: 'Engineer', download: 'Unduh' },
  rotate: 'Putar model vila',
  caps: [
    ['Vila yang terbuka lapis demi lapis.', 'Gulir dari sisa malam sampai tengah hari.'],
    ['Lantai atas untuk beristirahat.', 'Dua kamar tidur dan ruang kerja yang terhubung ke teras atap.'],
    ['Lantai bawah untuk berkumpul.', 'Ruang keluarga, meja makan, dan dapur menyatu tanpa sekat.'],
    ['Semuanya kembali menyatu.', 'Dua lantai, teras, dan atap tersusun lagi seperti semula.'],
    ['Lalu siang tiba.', 'Matahari tinggi dan bayangan paling pendek.'],
    ['Denah rumah.', 'Dilihat dari atas, bagian depan ada di bawah.'],
  ],
  rooms: {
    terrace: ['Teras atap', 'Kursi berjemur'], study: ['Ruang kerja', 'Rak buku'], kids: ['Kamar anak', 'Ranjang tunggal'], main: ['Kamar utama', 'Ranjang ganda'],
    kitchen: ['Dapur', 'Meja island'], bath: ['Kamar mandi', 'Shower kaca'], living: ['Ruang keluarga', 'Sofa L'], dining: ['Ruang makan', 'Meja empat kursi'],
  },
  plan: {
    label: 'Denah kedua lantai. Lantai bawah: dapur, ruang keluarga, tangga, kamar mandi, ruang makan, dan carport. Lantai atas: teras atap, ruang kerja, kamar anak, dan kamar utama.',
    bath: 'Mandi', stairs: 'Tangga', carport: 'Carport', deck: 'Dek',
    ground: 'Lantai bawah', groundNote: 'Satu ruang terbuka, kamar mandi 2,3 × 2,3 m',
    upper: 'Lantai atas', upperNote: 'Kamar utama 4,3 × 3,9 m, kamar anak 4,3 × 3,3 m',
  },
  cut: {
    title: 'Dibelah dua.', text: 'Rumah yang sama, dipotong tepat di ruang keluarga. Lantai atas menjorok 3 meter ke samping dan menjadi atap carport.',
    alt: 'Potongan rumah: ruang keluarga, dapur, tangga, dan ruang makan di lantai bawah; teras atap, ruang kerja, dan kamar tidur di atasnya; carport di kanan',
    height: '6,7 m',
    nums: [['140 m²', 'Luas lantai, dua tingkat'], ['281 m²', 'Lahan, 18 × 15,6 m'], ['26 m²', 'Teras atap'], ['2', 'Kamar tidur']],
  },
  light: {
    title: 'Bayangan jadi hiasannya.', text: 'Anak tangga menempel langsung ke dinding, jadi masing-masing punya bayangan sendiri. Di atas, kisi kayu melakukan hal yang sama di lantai ruang kerja.',
    stairs: 'Tangga kayu melayang dengan bayangan miring di dinding', study: 'Ruang kerja dengan bayangan bergaris dari kisi kayu di lantai',
  },
  living: { text: 'Ruang keluarga, dapur, dan tangga berada dalam satu ruang.', alt: 'Ruang keluarga dengan sofa L abu-abu, jendela ke taman, dapur di belakang, dan tangga kayu di kanan' },
  mats: {
    title: 'Empat bahan untuk seluruh rumah.', alt: 'Tampak depan vila di siang hari: kisi kayu, pintu kayu, dinding plester, jalan beton, dan jendela besar',
    list: [['Plester', 'Dinding dalam dan luar, dibiarkan polos supaya cahaya terlihat.'], ['Kayu', 'Pintu depan, dek, tangga, dan kisi di fasad.'], ['Beton', 'Fondasi, jalan mobil, dan jalan setapak ke pintu.'], ['Kaca', 'Jendela tinggi dan pagar teras.']],
  },
  crew: {
    title: 'Kenali engineer kami.', text: 'Rumah yang tampak ringan tetap harus kokoh. Tiga bagian ini paling banyak dihitung oleh engineer sipil kami.',
    alt: 'Lima engineer berhelm proyek dan rompi keselamatan, tangan bersedekap',
    list: [['Lantai atas', 'Menjorok 3 meter di atas carport, dan bebannya harus sampai ke fondasi.'], ['Tangga', 'Tiap anak tangga hanya ditahan dinding di satu sisi.'], ['Teras atap', '26 m² yang menahan orang, pot tanaman, dan air hujan.']],
  },
  end: { title: 'Bawa pulang vilanya.', text: 'Model 3D lengkap beserta perabotnya, dalam file GLB (590 KB).', button: 'Unduh model 3D', back: 'Kembali ke malam', alt: 'Vila di malam hari dengan cahaya hangat di jendela' },
  footer: { text: 'Dua lantai, satu atap datar, dan satu hari penuh di dalamnya.', label: 'Kaki halaman' },
};

export const texts = { en, id };
