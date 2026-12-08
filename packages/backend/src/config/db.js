import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;

export const connectDB = async () => {
  try {
    await mongoose.connect(uri, {
      // Mongoose handle configuration automatically
    });
    console.log("Conectado a MongoDB exitosamente con Mongoose!");
    return mongoose.connection;
  } catch (error) {
    console.error("Error al conectar a MongoDB:", error);
    process.exit(1);
  }
};

export const closeDB = async () => {
  await mongoose.disconnect();
};

export const getDB = (dbName) => {
  const client = mongoose.connection.getClient();
  if (!client) {
    throw new Error("Cliente de MongoDB no inicializado. Asegúrate de llamar a connectDB primero.");
  }
  return client.db(dbName || "test");
};

export default mongoose;
