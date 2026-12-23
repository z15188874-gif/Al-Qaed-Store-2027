import { Product, Order, User, Review } from "../types/store";

// Custom Auth State Manager
type AuthCallback = (user: any | null) => void;
const authCallbacks: Set<AuthCallback> = new Set();
let loggedInUser: any | null = null;

// On load, restore local user session if any
try {
  const cachedUser = localStorage.getItem("alqaed_user_session");
  if (cachedUser) {
    loggedInUser = JSON.parse(cachedUser);
  }
} catch (e) {
  console.error("Failed to restore cached user session:", e);
}

// REST Client Helper
async function apiFetch(endpoint: string, options: RequestInit = {}) {
  try {
    const res = await fetch(endpoint, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP error! status: ${res.status}`);
    }
    return await res.json();
  } catch (error: any) {
    const isFetchErr = error instanceof Error && (error.message?.includes("Failed to fetch") || error.message?.includes("fetch"));
    if (isFetchErr) {
      console.warn(`API Fetch Warning [${endpoint}] (transient reconnecting):`, error.message);
    } else {
      console.error(`API Fetch Error [${endpoint}]:`, error);
    }
    throw error;
  }
}

// Public Mock objects that match firebase structure
export const db = {};

export const auth = {
  get currentUser() {
    return loggedInUser;
  },
  onAuthStateChanged(callback: AuthCallback) {
    authCallbacks.add(callback);
    // Immediate trigger with current user state
    callback(loggedInUser);
    return () => {
      authCallbacks.delete(callback);
    };
  }
};

function triggerAuthChanged(user: any | null) {
  loggedInUser = user;
  if (user) {
    localStorage.setItem("alqaed_user_session", JSON.stringify(user));
  } else {
    localStorage.removeItem("alqaed_user_session");
  }
  authCallbacks.forEach(cb => cb(user));
}

export function doc(dbInstance: any, collectionName: string, id: string) {
  return { collection: collectionName, id };
}

export async function setDoc(docRef: { collection: string; id: string }, data: any) {
  if (docRef.collection === "products") {
    await dbUpdateProduct(data);
  } else if (docRef.collection === "orders") {
    await dbAddOrder(data);
  } else if (docRef.collection === "users") {
    await apiFetch("/api/db/users", {
      method: "POST",
      body: JSON.stringify(data)
    });
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  console.error(`Mock database error during ${operationType} on ${path}:`, error);
  throw error instanceof Error ? error : new Error(String(error));
}

export async function testConnection() {
  try {
    const products = await apiFetch("/api/db/products");
    console.log("Mock DB Connection Successful. Product count: ", products.length);
  } catch (error) {
    console.error("Mock DB Connection Failed: ", error);
  }
}

// ------------------------- AUTH SERVICES -------------------------
export async function signUpWithEmail(email: string, password: string, name: string, code: string): Promise<User> {
  try {
    const safeUser = await apiFetch("/api/db/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, name, code })
    });
    
    const mockUser = {
      uid: safeUser.id,
      displayName: safeUser.name,
      email: safeUser.email,
      role: safeUser.role || "customer",
    };
    
    triggerAuthChanged(mockUser);
    return safeUser;
  } catch (error: any) {
    throw new Error(error.message || "Failed to sign up");
  }
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  try {
    const safeUser = await apiFetch("/api/db/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });

    const mockUser = {
      uid: safeUser.id,
      displayName: safeUser.name,
      email: safeUser.email,
      role: safeUser.role,
      employeeData: safeUser.employeeData,
    };
    
    triggerAuthChanged(mockUser);
    return safeUser;
  } catch (error: any) {
    throw new Error(error.message || "Failed to sign in");
  }
}

export async function signInWithGoogle(): Promise<User> {
  try {
    const defaultEmail = "z15188874@gmail.com";
    const defaultName = "Zeyad Khater";
    
    const safeUser = await apiFetch("/api/db/auth/google", {
      method: "POST",
      body: JSON.stringify({ email: defaultEmail, name: defaultName })
    });

    const mockUser = {
      uid: safeUser.id,
      displayName: safeUser.name,
      email: safeUser.email,
      role: safeUser.role,
      employeeData: safeUser.employeeData,
    };
    
    triggerAuthChanged(mockUser);
    return safeUser;
  } catch (error: any) {
    throw new Error(error.message || "Failed to sign in with Google");
  }
}

export async function signInWithGoogleSimulated(email: string, name: string): Promise<User> {
  try {
    const safeUser = await apiFetch("/api/db/auth/google", {
      method: "POST",
      body: JSON.stringify({ email, name })
    });

    const mockUser = {
      uid: safeUser.id,
      displayName: safeUser.name,
      email: safeUser.email,
      role: safeUser.role,
      employeeData: safeUser.employeeData,
    };

    triggerAuthChanged(mockUser);
    return safeUser;
  } catch (error: any) {
    throw new Error(error.message || "Bypass sign in failed");
  }
}

export async function logOut(): Promise<void> {
  triggerAuthChanged(null);
}

export async function syncUserProfile(firebaseUser: any): Promise<User> {
  try {
    const safeUser = await apiFetch("/api/db/users", {
      method: "POST",
      body: JSON.stringify({
        id: firebaseUser.uid || firebaseUser.id,
        name: firebaseUser.displayName || firebaseUser.name || "User",
        email: firebaseUser.email,
        role: firebaseUser.role,
        employeeData: firebaseUser.employeeData
      })
    });
    return safeUser.user || safeUser;
  } catch (error) {
    console.warn("Could not sync user profile with server:", error);
    return {
      id: firebaseUser.uid || firebaseUser.id,
      name: firebaseUser.displayName || firebaseUser.name || "User",
      email: firebaseUser.email,
      role: firebaseUser.role || ((firebaseUser.email === "z15188874@gmail.com" || firebaseUser.email === "ziad_admin@alqaed.com" || firebaseUser.email === "zeyad011@gmail.com") ? "admin" : "customer"),
      employeeData: firebaseUser.employeeData
    };
  }
}

export async function dbGetUsers(): Promise<User[]> {
  try {
    return await apiFetch("/api/db/users");
  } catch (error) {
    console.error("Failed to get users:", error);
    return [];
  }
}

export async function dbSaveUser(user: User): Promise<any> {
  try {
    return await apiFetch("/api/db/users", {
      method: "POST",
      body: JSON.stringify(user)
    });
  } catch (error) {
    console.error("Failed to save user:", error);
    throw error;
  }
}

export async function dbDeleteUser(userId: string): Promise<any> {
  try {
    return await apiFetch(`/api/db/users/${userId}`, {
      method: "DELETE"
    });
  } catch (error) {
    console.error("Failed to delete user:", error);
    throw error;
  }
}

// ------------------------- PRODUCTS SERVICES -------------------------
export async function seedProductsIfEmpty(): Promise<void> {
  // Executed on server-side automatically
}

export function subscribeProducts(onUpdate: (products: Product[]) => void) {
  let isStopped = false;
  
  const fetchProducts = async () => {
    try {
      const items = await apiFetch("/api/db/products");
      if (!isStopped) {
        onUpdate(items);
      }
    } catch (e: any) {
      if (e instanceof Error && (e.message?.includes("Failed to fetch") || e.message?.includes("fetch"))) {
        console.warn("Retrying subscribeProducts (waiting for backend to be online)...");
      } else {
        console.error("Failed to fetch subscribed products:", e);
      }
    }
  };

  fetchProducts();
  const intervalId = setInterval(fetchProducts, 3000);

  return () => {
    isStopped = true;
    clearInterval(intervalId);
  };
}

export async function dbAddProduct(product: Product): Promise<void> {
  await apiFetch("/api/db/products", {
    method: "POST",
    body: JSON.stringify(product)
  });
}

export async function dbUpdateProduct(product: Product): Promise<void> {
  await apiFetch("/api/db/products", {
    method: "POST",
    body: JSON.stringify(product)
  });
}

export async function dbDeleteProduct(productId: string): Promise<void> {
  await apiFetch(`/api/db/products/${productId}`, {
    method: "DELETE"
  });
}

export async function dbAddReview(productId: string, review: Review, allReviews: Review[]): Promise<void> {
  const sum = [review, ...allReviews].reduce((acc, r) => acc + r.rating, 0);
  const avg = parseFloat((sum / ([review, ...allReviews].length)).toFixed(1));
  
  const products = await apiFetch("/api/db/products");
  const target = products.find((p: any) => p.id === productId);
  if (target) {
    target.reviews = [review, ...allReviews];
    target.reviewsCount = allReviews.length + 1;
    target.rating = avg;
    await dbUpdateProduct(target);
  }
}

// ------------------------- ORDERS SERVICES -------------------------
export function subscribeOrders(onUpdate: (orders: Order[]) => void, user: User | null) {
  if (!user) {
    onUpdate([]);
    return () => {};
  }

  let isStopped = false;

  const fetchOrders = async () => {
    try {
      const allOrders = await apiFetch("/api/db/orders");
      if (isStopped) return;

      let filtered = allOrders;
      if (user.role !== "admin") {
        filtered = allOrders.filter((o: any) => o.userId === user.id);
      }
      filtered.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
      onUpdate(filtered);
    } catch (e: any) {
      if (e instanceof Error && (e.message?.includes("Failed to fetch") || e.message?.includes("fetch"))) {
        console.warn("Retrying subscribeOrders (waiting for backend to be online)...");
      } else {
        console.error("Failed to fetch subscribed orders:", e);
      }
    }
  };

  fetchOrders();
  const intervalId = setInterval(fetchOrders, 3000);

  return () => {
    isStopped = true;
    clearInterval(intervalId);
  };
}

export async function dbAddOrder(order: Order): Promise<void> {
  await apiFetch("/api/db/orders", {
    method: "POST",
    body: JSON.stringify(order)
  });
}

export async function dbUpdateOrderStatus(orderId: string, status: "pending" | "processing" | "shipped" | "delivered"): Promise<void> {
  const allOrders = await apiFetch("/api/db/orders");
  const target = allOrders.find((o: any) => o.id === orderId);
  if (target) {
    target.status = status;
    await dbAddOrder(target);
  }
}
