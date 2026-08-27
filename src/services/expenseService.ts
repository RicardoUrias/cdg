import {
  collection,
  doc,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDocs,
  query,
  orderBy,
  limit
} from "firebase/firestore";
import { db } from "../firebase/config";
import { Expense, CoupleSettings } from "../types";

const EXPENSES_COLLECTION = "expenses";
const SETTINGS_COLLECTION = "settings";
const SETTINGS_DOC_ID = "couple_config";

export const DEFAULT_SETTINGS: CoupleSettings = {
  person1Name: "Choncho",
  person2Name: "My Love",
  monthlyBudget: 25000,
  currencySymbol: "$"
};

/**
 * Subscribe to expenses collection in real-time
 */
export function subscribeExpenses(onData: (expenses: Expense[]) => void, onError?: (err: Error) => void) {
  const expensesRef = collection(db, EXPENSES_COLLECTION);
  const q = query(expensesRef, orderBy("date", "desc"));

  return onSnapshot(
    q,
    (snapshot) => {
      const expenses: Expense[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          amount: Number(data.amount) || 0,
          description: data.description || "",
          category: data.category || "Hogar",
          subcategory: data.subcategory || "Varios",
          date: data.date || new Date().toISOString().split("T")[0],
          paidBy: data.paidBy === "person2" ? "person2" : "person1",
          splitType: data.splitType || "shared_50_50",
          customRatioPerson1: data.customRatioPerson1 ?? 50,
          customRatioPerson2: data.customRatioPerson2 ?? 50,
          notes: data.notes || "",
          createdAt: data.createdAt || new Date().toISOString()
        };
      });
      onData(expenses);
    },
    (err) => {
      console.error("Firestore expenses error:", err);
      if (onError) onError(err);
    }
  );
}

/**
 * Subscribe to settings document in real-time
 */
export function subscribeSettings(onData: (settings: CoupleSettings) => void) {
  const settingsRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);

  return onSnapshot(settingsRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.data();
      let person1Name = data.person1Name;
      let person2Name = data.person2Name;

      // Migrate old default names if present
      if (!person1Name || person1Name === "Él") person1Name = "Choncho";
      if (!person2Name || person2Name === "Ella") person2Name = "My Love";

      // Save updated names back to Firestore if migrated
      if (data.person1Name === "Él" || data.person2Name === "Ella") {
        updateDoc(settingsRef, { person1Name, person2Name, updatedAt: new Date().toISOString() }).catch(console.error);
      }

      onData({
        person1Name,
        person2Name,
        monthlyBudget: Number(data.monthlyBudget) || DEFAULT_SETTINGS.monthlyBudget,
        currencySymbol: data.currencySymbol || DEFAULT_SETTINGS.currencySymbol,
        updatedAt: data.updatedAt
      });
    } else {
      // Initialize with defaults if not created yet
      setDoc(settingsRef, {
        ...DEFAULT_SETTINGS,
        updatedAt: new Date().toISOString()
      }).catch((err) => console.error("Error setting default settings:", err));
      onData(DEFAULT_SETTINGS);
    }
  });
}

export async function addExpense(expense: Omit<Expense, "id" | "createdAt">): Promise<string> {
  const expensesRef = collection(db, EXPENSES_COLLECTION);
  const newDoc = await addDoc(expensesRef, {
    ...expense,
    createdAt: new Date().toISOString()
  });
  return newDoc.id;
}

export async function updateExpense(id: string, expense: Partial<Expense>): Promise<void> {
  const docRef = doc(db, EXPENSES_COLLECTION, id);
  await updateDoc(docRef, { ...expense });
}

export async function deleteExpense(id: string): Promise<void> {
  const docRef = doc(db, EXPENSES_COLLECTION, id);
  await deleteDoc(docRef);
}

export async function updateCoupleSettings(settings: Partial<CoupleSettings>): Promise<void> {
  const settingsRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
  await setDoc(settingsRef, {
    ...settings,
    updatedAt: new Date().toISOString()
  }, { merge: true });
}

/**
 * Seed initial realistic demo expenses if database is empty so user can immediately see rich charts and balances
 */
export async function seedInitialDataIfEmpty(): Promise<void> {
  try {
    const expensesRef = collection(db, EXPENSES_COLLECTION);
    const q = query(expensesRef, limit(1));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      console.log("Seeding sample couple expenses...");
      const today = new Date();
      const year = today.getFullYear();
      const monthStr = String(today.getMonth() + 1).padStart(2, "0");

      const demoItems: Omit<Expense, "id" | "createdAt">[] = [
        {
          amount: 8500,
          description: "Renta de Departamento",
          category: "Hogar",
          subcategory: "Renta / Hipoteca",
          date: `${year}-${monthStr}-01`,
          paidBy: "person1",
          splitType: "shared_50_50",
          notes: "Transferencia mensual recibo departamento"
        },
        {
          amount: 2150,
          description: "Supermercado Semanal (Walmart)",
          category: "Hogar",
          subcategory: "Mandado",
          date: `${year}-${monthStr}-03`,
          paidBy: "person2",
          splitType: "shared_50_50",
          notes: "Compras para la despensa del mes"
        },
        {
          amount: 1450,
          description: "Recibo de Luz y Agua",
          category: "Hogar",
          subcategory: "Recibos",
          date: `${year}-${monthStr}-05`,
          paidBy: "person1",
          splitType: "shared_50_50"
        },
        {
          amount: 850,
          description: "Cena de aniversario en Restaurante",
          category: "Recreativo",
          subcategory: "Salidas / Bares",
          date: `${year}-${monthStr}-06`,
          paidBy: "person1",
          splitType: "shared_50_50",
          notes: "Salida especial de fin de semana"
        },
        {
          amount: 920,
          description: "Gasolina Auto Familiar",
          category: "Transporte",
          subcategory: "Gasolina",
          date: `${year}-${monthStr}-08`,
          paidBy: "person2",
          splitType: "shared_50_50"
        },
        {
          amount: 499,
          description: "Suscripción Netflix & Spotify",
          category: "Servicios & Suscripciones",
          subcategory: "Streaming (Netflix, Spotify, etc.)",
          date: `${year}-${monthStr}-09`,
          paidBy: "person2",
          splitType: "shared_50_50"
        },
        {
          amount: 650,
          description: "Alimento Perro (Mascotas)",
          category: "Mascotas",
          subcategory: "Alimento",
          date: `${year}-${monthStr}-10`,
          paidBy: "person1",
          splitType: "shared_50_50"
        },
        {
          amount: 1200,
          description: "Farmacia y Medicinas",
          category: "Salud & Cuidado Personal",
          subcategory: "Farmacia / Medicinas",
          date: `${year}-${monthStr}-11`,
          paidBy: "person2",
          splitType: "shared_50_50"
        }
      ];

      for (const item of demoItems) {
        await addExpense(item);
      }
    }
  } catch (err) {
    console.warn("Could not check/seed demo data:", err);
  }
}
