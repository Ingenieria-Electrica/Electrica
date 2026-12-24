// Única fuente de contactos, enlaces propios y datos del programa
const instagram = (cuenta) => ({ cuenta: `@${cuenta}`, url: `https://www.instagram.com/${cuenta}` });

export const SITIO = {
  nombre: 'Eléctrica Medellín',
  autor: { nombre: 'Santiago Escobar Arias', instagram: instagram('s_escobar__'), github: 'https://github.com/S3scobar', correo: 'saescobara@unal.edu.co' },
  colaboradora: { nombre: 'Kevin David Aristizábal Giraldo', correo: 'Karistizabalg@unal.edu.co' },
  representacion: {
    instagram: instagram('ingelectrica_unalmed'),
    personas: [
      { nombre: 'Luis Fernando Carrillo Méndez', cargo: 'Representante estudiantil', instagram: instagram('carrilo_3003'), correo: 'Lcarrillom@unal.edu.co', whatsapp: { numero: '311 846 7650', url: 'https://wa.me/573118467650' } },
      { nombre: 'Kevin David Aristizábal Giraldo', cargo: 'Colaborador de carrera', correo: 'Karistizabalg@unal.edu.co', whatsapp: { numero: '311 417 4322', url: 'https://wa.me/573114174322' } },
    ],
  },
  whatsapp: 'https://chat.whatsapp.com/KLyM40QAcm9Gbp0Lu8xwYI',
  recursos: 'https://drive.google.com/drive/folders/1BQ-_F8mMHXpZc0_rKxFTF2u4Im9TVTYZ',
  grupos: [
    {
      id: 'ampere', nombre: 'Grupo Ampère', que: 'Grupo estudiantil de Ingeniería Eléctrica', instagram: instagram('ampere_unalmed'), correo: 'ampere_med@unal.edu.co', buscar: 'ampere|grupo estudiantil|semillero|ieee',
      texto: 'Complementa las clases con proyectos, visitas técnicas y actividades extracurriculares de ingeniería, a partir de la autogestión y el liderazgo de sus estudiantes.',
    },
  ],
  programa: {
    nombre: 'Ingeniería Eléctrica', titulo: 'Ingeniero(a) Electricista', creditos: 170, semestres: 10, codigoSia: '3535', snies: '120', creacion: 1973,
    contacto: { areaCurricular: 'areasfm_med@unal.edu.co', estudiantes: 'fmcontigo_med@unal.edu.co' },
    enlaces: {
      pagina: 'https://old-minas.medellin.unal.edu.co/formacion/pregrado/ingenieriaelectrica',
      malla: 'https://old-minas.medellin.unal.edu.co/images/2026/mallas_pregrado/Programa_Ingenieria_Electrica.pdf',
      pep: 'https://old-minas.medellin.unal.edu.co/descargas/PEP/PEPIngenieriaElectrica.pdf',
      tutorias: 'https://sites.google.com/unal.edu.co/gea-unal-sede-medellin/tutorías',
    },
  },
};
