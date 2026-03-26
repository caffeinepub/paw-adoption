import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getStoredUser } from "../App";
import { AdoptionStatus, PetStatus } from "../backend";
import type { AdoptionRequest, Pet } from "../backend";
import { useActor } from "./useActor";

export type { Pet, AdoptionRequest };
export { PetStatus, AdoptionStatus };

export function useAllPets() {
  const { actor, isFetching } = useActor();
  return useQuery<Pet[]>({
    queryKey: ["pets"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPets();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllRequests() {
  const { actor, isFetching } = useActor();
  return useQuery<AdoptionRequest[]>({
    queryKey: ["requests"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRequests();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRequestsByEmail(email: string) {
  const { actor, isFetching } = useActor();
  return useQuery<AdoptionRequest[]>({
    queryKey: ["requests", "email", email],
    queryFn: async () => {
      if (!actor || !email) return [];
      return actor.getRequestsByEmail(email);
    },
    enabled: !!actor && !isFetching && !!email,
  });
}

export function useAddPet() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      name: string;
      breed: string;
      species: string;
      age: bigint;
      gender: string;
      weight: string;
      description: string;
      imageUrl: string;
      vaccinationHistory: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addPet(
        data.name,
        data.breed,
        data.species,
        data.age,
        data.gender,
        data.weight,
        data.description,
        data.imageUrl,
        data.vaccinationHistory,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pets"] }),
  });
}

export function useUpdatePet() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      petId: bigint;
      name: string;
      breed: string;
      species: string;
      age: bigint;
      gender: string;
      weight: string;
      description: string;
      imageUrl: string;
      vaccinationHistory: string;
      status: PetStatus;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updatePet(
        data.petId,
        data.name,
        data.breed,
        data.species,
        data.age,
        data.gender,
        data.weight,
        data.description,
        data.imageUrl,
        data.vaccinationHistory,
        data.status,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pets"] }),
  });
}

export function useDeletePet() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (petId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deletePet(petId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pets"] }),
  });
}

export function useCreateAdoptionRequest() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ petId }: { petId: bigint }) => {
      if (!actor) throw new Error("Not connected");
      const stored = getStoredUser();
      const email = stored?.email ?? "";
      const name = stored?.name ?? "";
      return actor.createAdoptionRequestByEmail(email, petId, name);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["requests"] }),
  });
}

export function useApproveRequest() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (requestId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.approveRequest(requestId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["requests"] }),
  });
}

export function useRejectRequest() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (requestId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.rejectRequest(requestId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["requests"] }),
  });
}

export function useSeed() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: () => {
      if (!actor) throw new Error("Not connected");
      return actor.seed();
    },
  });
}
