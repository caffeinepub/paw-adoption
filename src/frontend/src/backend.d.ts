import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Pet {
    id: bigint;
    age: bigint;
    weight: string;
    status: PetStatus;
    name: string;
    description: string;
    imageUrl: string;
    gender: string;
    breed: string;
    species: string;
    vaccinationHistory: string;
}
export interface User {
    password: string;
    name: string;
    role: UserRole;
    email: string;
}
export interface AdoptionRequest {
    id: bigint;
    status: AdoptionStatus;
    userEmail: string;
    petId: bigint;
}
export interface UserProfile {
    name: string;
    role: UserRole;
    email: string;
}
export enum AdoptionStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum PetStatus {
    pending = "pending",
    available = "available",
    adopted = "adopted"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addPet(name: string, breed: string, species: string, age: bigint, gender: string, weight: string, description: string, imageUrl: string, vaccinationHistory: string): Promise<bigint>;
    approveRequest(requestId: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createAdoptionRequest(user: Principal, petId: bigint, userName: string): Promise<bigint>;
    createAdoptionRequestByEmail(userEmail: string, petId: bigint, userName: string): Promise<bigint>;
    createUser(name: string, email: string, password: string): Promise<void>;
    deletePet(petId: bigint): Promise<void>;
    getAllPets(): Promise<Array<Pet>>;
    getAllRequests(): Promise<Array<AdoptionRequest>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPet(petId: bigint): Promise<Pet | null>;
    getRequest(requestId: bigint): Promise<AdoptionRequest | null>;
    getRequestsByEmail(email: string): Promise<Array<AdoptionRequest>>;
    getUser(email: string): Promise<User | null>;
    getUserName(email: string): Promise<string | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    login(email: string, password: string): Promise<User | null>;
    rejectRequest(requestId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    seed(): Promise<void>;
    updatePet(petId: bigint, name: string, breed: string, species: string, age: bigint, gender: string, weight: string, description: string, imageUrl: string, vaccinationHistory: string, status: PetStatus): Promise<void>;
}
