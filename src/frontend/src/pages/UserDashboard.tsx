import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useNavigate } from "@tanstack/react-router";
import {
  CheckCircle,
  Clock,
  Heart,
  LogOut,
  PawPrint,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { clearStoredUser, getStoredUser } from "../App";
import { useActor } from "../hooks/useActor";
import {
  AdoptionStatus,
  type Pet,
  PetStatus,
  useAllPets,
  useCreateAdoptionRequest,
  useRequestsByEmail,
  useSeed,
} from "../hooks/useQueries";

const SAMPLE_PETS: Pet[] = [
  {
    id: BigInt(1),
    name: "Buddy",
    breed: "Golden Retriever",
    species: "Dog",
    age: BigInt(2),
    gender: "Male",
    weight: "28kg",
    description:
      "Buddy is a playful and affectionate golden retriever who loves fetch and cuddles.",
    imageUrl: "/assets/generated/pet-golden-retriever.dim_400x300.jpg",
    status: PetStatus.available,
    vaccinationHistory: "Rabies (2024), Distemper (2024), Bordetella (2023)",
  },
  {
    id: BigInt(2),
    name: "Whiskers",
    breed: "Tabby Cat",
    species: "Cat",
    age: BigInt(3),
    gender: "Female",
    weight: "4kg",
    description:
      "Whiskers is a gentle, independent cat who enjoys sunny spots and gentle petting.",
    imageUrl: "/assets/generated/pet-tabby-cat.dim_400x300.jpg",
    status: PetStatus.available,
    vaccinationHistory: "Rabies (2024), FVRCP (2023), FeLV (2023)",
  },
  {
    id: BigInt(3),
    name: "Snowball",
    breed: "Holland Lop",
    species: "Rabbit",
    age: BigInt(1),
    gender: "Female",
    weight: "1.8kg",
    description:
      "Snowball is an adorable rabbit who loves to hop around and enjoy fresh vegetables.",
    imageUrl: "/assets/generated/pet-white-rabbit.dim_400x300.jpg",
    status: PetStatus.pending,
    vaccinationHistory: "RHDV2 (2024)",
  },
  {
    id: BigInt(4),
    name: "Mango",
    breed: "Sun Conure",
    species: "Bird",
    age: BigInt(2),
    gender: "Male",
    weight: "0.12kg",
    description:
      "Mango is a vibrant and social parrot who loves to sing and interact with people.",
    imageUrl: "/assets/generated/pet-parrot.dim_400x300.jpg",
    status: PetStatus.available,
    vaccinationHistory: "Newcastle Disease (2024), Polyomavirus (2023)",
  },
  {
    id: BigInt(5),
    name: "Peanut",
    breed: "American Short Hair",
    species: "Guinea Pig",
    age: BigInt(1),
    gender: "Male",
    weight: "0.9kg",
    description:
      "Peanut is a curious and friendly guinea pig who loves fresh greens and gentle cuddles.",
    imageUrl: "/assets/generated/pet-guinea-pig.dim_400x300.jpg",
    status: PetStatus.available,
    vaccinationHistory: "No vaccinations required for guinea pigs.",
  },
  {
    id: BigInt(6),
    name: "Hazel",
    breed: "Syrian Hamster",
    species: "Hamster",
    age: BigInt(1),
    gender: "Female",
    weight: "0.15kg",
    description:
      "Hazel is an energetic hamster who loves running on her wheel and exploring her habitat.",
    imageUrl: "/assets/generated/pet-hamster.dim_400x300.jpg",
    status: PetStatus.available,
    vaccinationHistory: "No vaccinations required for hamsters.",
  },
  {
    id: BigInt(7),
    name: "Duke",
    breed: "German Shepherd",
    species: "Dog",
    age: BigInt(4),
    gender: "Male",
    weight: "32kg",
    description:
      "Duke is a loyal and intelligent German Shepherd who excels at obedience training and loves outdoor adventures.",
    imageUrl: "/assets/generated/pet-german-shepherd.dim_400x300.jpg",
    status: PetStatus.available,
    vaccinationHistory: "Rabies (2024), DHPP (2024), Leptospirosis (2023)",
  },
  {
    id: BigInt(8),
    name: "Luna",
    breed: "Persian Cat",
    species: "Cat",
    age: BigInt(2),
    gender: "Female",
    weight: "3.5kg",
    description:
      "Luna is a graceful Persian cat with a calm temperament, perfect for a quiet home.",
    imageUrl: "/assets/generated/pet-persian-cat.dim_400x300.jpg",
    status: PetStatus.available,
    vaccinationHistory: "Rabies (2024), FVRCP (2024), Chlamydophila (2023)",
  },
];

function PetStatusBadge({ status }: { status: PetStatus }) {
  if (status === PetStatus.available)
    return (
      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 rounded-full">
        Available
      </Badge>
    );
  if (status === PetStatus.pending)
    return (
      <Badge className="bg-amber-100 text-amber-700 border-amber-200 rounded-full">
        Pending
      </Badge>
    );
  return (
    <Badge className="bg-slate-100 text-slate-600 border-slate-200 rounded-full">
      Adopted
    </Badge>
  );
}

function AdoptionStatusBadge({ status }: { status: AdoptionStatus }) {
  if (status === AdoptionStatus.pending)
    return (
      <Badge className="bg-amber-100 text-amber-700 border-amber-200 rounded-full">
        Pending
      </Badge>
    );
  if (status === AdoptionStatus.approved)
    return (
      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 rounded-full">
        Approved
      </Badge>
    );
  return (
    <Badge className="bg-red-100 text-red-700 border-red-200 rounded-full">
      Rejected
    </Badge>
  );
}

export default function UserDashboard() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const { actor } = useActor();
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [requestedPets, setRequestedPets] = useState<Set<string>>(new Set());

  const seed = useSeed();
  const { data: pets, isLoading: petsLoading } = useAllPets();
  const { data: myRequests = [] } = useRequestsByEmail(user?.email ?? "");
  const createRequest = useCreateAdoptionRequest();

  useEffect(() => {
    if (actor) {
      seed.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actor, seed.mutate]);

  const displayPets = (pets && pets.length > 0 ? pets : SAMPLE_PETS).filter(
    (p) => p.status !== PetStatus.adopted,
  );

  function handleLogout() {
    clearStoredUser();
    navigate({ to: "/" });
  }

  async function handleAdoptionRequest(pet: Pet) {
    const key = pet.id.toString();
    if (requestedPets.has(key)) return;
    try {
      await createRequest.mutateAsync({ petId: pet.id });
      setRequestedPets((prev) => new Set([...prev, key]));
      toast.success(`Adoption request sent for ${pet.name}!`);
      setSelectedPet(null);
    } catch {
      toast.error("Failed to send request. Please try again.");
    }
  }

  return (
    <div className="min-h-screen paw-bg">
      <header className="bg-surface border-b border-border sticky top-0 z-10 shadow-xs">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PawPrint className="w-6 h-6 text-primary" />
            <span className="font-bold text-foreground">
              Pawsitive Connections
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
              <User className="w-4 h-4" />
              <span>
                Welcome,{" "}
                <strong className="text-foreground">{user?.name}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-destructive transition-colors"
              data-ocid="dashboard.logout_button"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">User Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Find your perfect companion today
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-foreground mb-5">
              Available Pets for Adoption
            </h2>

            {petsLoading ? (
              <div
                className="grid sm:grid-cols-2 md:grid-cols-3 gap-4"
                data-ocid="dashboard.loading_state"
              >
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-card rounded-2xl h-64 animate-pulse border border-border"
                  />
                ))}
              </div>
            ) : displayPets.length === 0 ? (
              <div
                className="text-center py-16 text-muted-foreground"
                data-ocid="dashboard.empty_state"
              >
                <Heart className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No pets available right now</p>
                <p className="text-sm">Check back soon!</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                <AnimatePresence>
                  {displayPets.map((pet, idx) => (
                    <motion.div
                      key={pet.id.toString()}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.07 }}
                      className="bg-card rounded-2xl border border-border shadow-card overflow-hidden"
                      data-ocid={`pets.item.${idx + 1}`}
                    >
                      <div className="relative h-40 overflow-hidden">
                        <img
                          src={
                            pet.imageUrl ||
                            "/assets/generated/pet-golden-retriever.dim_400x300.jpg"
                          }
                          alt={pet.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "/assets/generated/pet-golden-retriever.dim_400x300.jpg";
                          }}
                        />
                        <div className="absolute top-2 right-2">
                          <PetStatusBadge status={pet.status} />
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-foreground text-lg">
                          {pet.name}
                        </h3>
                        <p className="text-muted-foreground text-sm">
                          {pet.breed}
                        </p>
                        {pet.species && (
                          <p className="text-muted-foreground text-xs">
                            {pet.species}
                          </p>
                        )}
                        <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                          <span>{Number(pet.age)}yr</span>
                          <span>{pet.gender}</span>
                          {pet.weight && <span>{pet.weight}</span>}
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedPet(pet)}
                          className="mt-3 w-full bg-primary/10 text-primary py-1.5 rounded-full text-sm font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
                          data-ocid={`pets.view_button.${idx + 1}`}
                        >
                          View Details
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="bg-card rounded-2xl border border-border shadow-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-foreground">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
              </div>
              <Badge className="bg-primary/10 text-primary border-none rounded-full text-xs">
                Pet Lover
              </Badge>
            </div>

            <div className="bg-card rounded-2xl border border-border shadow-card p-5">
              <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-accent" />
                My Requests
              </h3>
              {myRequests.length === 0 ? (
                <div data-ocid="requests.empty_state">
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No requests yet. Browse pets above!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myRequests.slice(0, 5).map((req, idx) => {
                    const pet = displayPets.find((p) => p.id === req.petId);
                    return (
                      <div
                        key={req.id.toString()}
                        className="flex items-center justify-between"
                        data-ocid={`requests.item.${idx + 1}`}
                      >
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {pet?.name ?? `Pet #${req.petId}`}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Request #{req.id.toString()}
                          </p>
                        </div>
                        <AdoptionStatusBadge status={req.status} />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-card rounded-2xl border border-border shadow-card p-5">
              <h3 className="font-bold text-foreground mb-3">Quick Links</h3>
              <div className="space-y-2 text-sm">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Heart className="w-3.5 h-3.5" /> Adoption Guide
                </span>
                <span className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle className="w-3.5 h-3.5" /> Pet Care Tips
                </span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Dialog
        open={!!selectedPet}
        onOpenChange={(open) => !open && setSelectedPet(null)}
      >
        <DialogContent className="max-w-lg rounded-2xl" data-ocid="pets.dialog">
          {selectedPet && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl font-bold">
                  {selectedPet.name}
                </DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  {selectedPet.breed}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <img
                  src={
                    selectedPet.imageUrl ||
                    "/assets/generated/pet-golden-retriever.dim_400x300.jpg"
                  }
                  alt={selectedPet.name}
                  className="w-full h-56 object-cover rounded-xl"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "/assets/generated/pet-golden-retriever.dim_400x300.jpg";
                  }}
                />
                <div className="flex gap-2 text-sm flex-wrap">
                  <span className="bg-muted rounded-full px-3 py-1">
                    <strong>Age:</strong> {Number(selectedPet.age)} yrs
                  </span>
                  <span className="bg-muted rounded-full px-3 py-1">
                    <strong>Gender:</strong> {selectedPet.gender}
                  </span>
                  {selectedPet.species && (
                    <span className="bg-muted rounded-full px-3 py-1">
                      <strong>Species:</strong> {selectedPet.species}
                    </span>
                  )}
                  {selectedPet.weight && (
                    <span className="bg-muted rounded-full px-3 py-1">
                      <strong>Weight:</strong> {selectedPet.weight}
                    </span>
                  )}
                  <PetStatusBadge status={selectedPet.status} />
                </div>
                <p className="text-foreground text-sm leading-relaxed">
                  {selectedPet.description}
                </p>
                {selectedPet.vaccinationHistory && (
                  <div className="bg-muted/50 rounded-xl p-3">
                    <p className="text-xs font-semibold text-foreground mb-1">
                      💉 Vaccination History
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {selectedPet.vaccinationHistory}
                    </p>
                  </div>
                )}
                {selectedPet.status !== PetStatus.adopted && (
                  <button
                    type="button"
                    onClick={() => handleAdoptionRequest(selectedPet)}
                    disabled={
                      requestedPets.has(selectedPet.id.toString()) ||
                      createRequest.isPending
                    }
                    className="w-full bg-accent text-accent-foreground py-2.5 rounded-full font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
                    data-ocid="pets.adopt_button"
                  >
                    {requestedPets.has(selectedPet.id.toString())
                      ? "Request Sent ✓"
                      : "Request Adoption"}
                  </button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <footer className="border-t border-border bg-surface mt-12 py-6 px-6">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-primary"
          >
            caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}
