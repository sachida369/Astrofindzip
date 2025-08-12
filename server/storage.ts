import { type User, type InsertUser, type Reading, type InsertReading } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getReading(id: string): Promise<Reading | undefined>;
  createReading(reading: InsertReading): Promise<Reading>;
  updateReading(id: string, data: Partial<Reading>): Promise<Reading | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private readings: Map<string, Reading>;

  constructor() {
    this.users = new Map();
    this.readings = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getReading(id: string): Promise<Reading | undefined> {
    return this.readings.get(id);
  }

  async createReading(insertReading: InsertReading): Promise<Reading> {
    const id = randomUUID();
    const reading: Reading = {
      ...insertReading,
      id,
      partnerData: insertReading.partnerData || null,
      readingResult: null,
      paymentId: null,
      status: "pending",
      createdAt: new Date(),
      userId: null,
    };
    this.readings.set(id, reading);
    return reading;
  }

  async updateReading(id: string, data: Partial<Reading>): Promise<Reading | undefined> {
    const reading = this.readings.get(id);
    if (!reading) return undefined;
    
    const updatedReading = { ...reading, ...data };
    this.readings.set(id, updatedReading);
    return updatedReading;
  }
}

export const storage = new MemStorage();
