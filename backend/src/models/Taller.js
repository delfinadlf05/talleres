import mongoose from 'mongoose';

const inscriptoSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    // El email se guarda siempre en minúsculas: así "Ana@x.com" y "ana@x.com" son la misma persona.
    email: { type: String, required: true, trim: true, lowercase: true },
  },
  { _id: false },
);

const tallerSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true, maxlength: 80 },
    descripcion: { type: String, trim: true, default: '', maxlength: 500 },
    cupo: { type: Number, required: true, min: 1, validate: { validator: Number.isInteger } },
    inscriptos: { type: [inscriptoSchema], default: [] },
    fechaInicio: { type: Date, required: true },
  },
  { timestamps: true },
);

export default mongoose.models.Taller || mongoose.model('Taller', tallerSchema);
