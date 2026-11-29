import mongoose from 'mongoose';

/** Compteurs pour les numéros de référence (ex. ABV-2027-0042). */
const CounterSchema = new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } }, { versionKey: false });

const Counter = mongoose.model('Counter', CounterSchema);

export async function nextSequence(key) {
  const doc = await Counter.findOneAndUpdate({ _id: key }, { $inc: { seq: 1 } }, { new: true, upsert: true });
  return doc.seq;
}

export default Counter;
