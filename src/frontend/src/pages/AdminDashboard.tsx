import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "@tanstack/react-router";
import {
  BarChart3,
  CheckCircle,
  Clock,
  Dog,
  Loader2,
  LogOut,
  PawPrint,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { clearStoredUser, getStoredUser } from "../App";
import { useActor } from "../hooks/useActor";
import {
  AdoptionStatus,
  type Pet,
  PetStatus,
  useAddPet,
  useAllPets,
  useAllRequests,
  useApproveRequest,
  useDeletePet,
  useRejectRequest,
  useSeed,
  useUpdatePet,
} from "../hooks/useQueries";

type PetFormData = {
  name: string;
  breed: string;
  species: string;
  age: string;
  gender: string;
  weight: string;
  description: string;
  imageUrl: string;
  vaccinationHistory: string;
  status: PetStatus;
};

const emptyForm: PetFormData = {
  name: "",
  breed: "",
  species: "",
  age: "",
  gender: "Male",
  weight: "",
  description: "",
  imageUrl: "",
  vaccinationHistory: "",
  status: PetStatus.available,
};

function PetStatusBadge({ status }: { status: PetStatus }) {
  if (status === PetStatus.available)
    return (
      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 rounded-full text-xs">
        Available
      </Badge>
    );
  if (status === PetStatus.pending)
    return (
      <Badge className="bg-amber-100 text-amber-700 border-amber-200 rounded-full text-xs">
        Pending
      </Badge>
    );
  return (
    <Badge className="bg-slate-100 text-slate-600 border-slate-200 rounded-full text-xs">
      Adopted
    </Badge>
  );
}

function AdoptionStatusBadge({ status }: { status: AdoptionStatus }) {
  if (status === AdoptionStatus.pending)
    return (
      <Badge className="bg-amber-100 text-amber-700 border-amber-200 rounded-full text-xs">
        Pending
      </Badge>
    );
  if (status === AdoptionStatus.approved)
    return (
      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 rounded-full text-xs">
        Approved
      </Badge>
    );
  return (
    <Badge className="bg-red-100 text-red-700 border-red-200 rounded-full text-xs">
      Rejected
    </Badge>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const { actor } = useActor();

  const { data: pets = [], isLoading: petsLoading } = useAllPets();
  const { data: requests = [], isLoading: reqLoading } = useAllRequests();
  const addPet = useAddPet();
  const updatePet = useUpdatePet();
  const deletePet = useDeletePet();
  const approveReq = useApproveRequest();
  const rejectReq = useRejectRequest();
  const seed = useSeed();

  const [petDialog, setPetDialog] = useState<"add" | "edit" | null>(null);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [deleteConfirmPet, setDeleteConfirmPet] = useState<Pet | null>(null);
  const [form, setForm] = useState<PetFormData>(emptyForm);

  useEffect(() => {
    if (actor) {
      seed.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actor, seed.mutate]);

  function openAdd() {
    setForm(emptyForm);
    setEditingPet(null);
    setPetDialog("add");
  }

  function openEdit(pet: Pet) {
    setForm({
      name: pet.name,
      breed: pet.breed,
      species: pet.species ?? "",
      age: pet.age.toString(),
      gender: pet.gender,
      weight: pet.weight ?? "",
      description: pet.description,
      imageUrl: pet.imageUrl,
      vaccinationHistory: pet.vaccinationHistory ?? "",
      status: pet.status,
    });
    setEditingPet(pet);
    setPetDialog("edit");
  }

  async function handleSubmitPet() {
    if (!form.name || !form.breed || !form.age) {
      toast.error("Please fill required fields.");
      return;
    }
    try {
      if (petDialog === "add") {
        await addPet.mutateAsync({
          name: form.name,
          breed: form.breed,
          species: form.species,
          age: BigInt(form.age),
          gender: form.gender,
          weight: form.weight,
          description: form.description,
          imageUrl: form.imageUrl,
          vaccinationHistory: form.vaccinationHistory,
        });
        toast.success("Pet added successfully!");
      } else if (editingPet) {
        await updatePet.mutateAsync({
          petId: editingPet.id,
          name: form.name,
          breed: form.breed,
          species: form.species,
          age: BigInt(form.age),
          gender: form.gender,
          weight: form.weight,
          description: form.description,
          imageUrl: form.imageUrl,
          vaccinationHistory: form.vaccinationHistory,
          status: form.status,
        });
        toast.success("Pet updated!");
      }
      setPetDialog(null);
    } catch {
      toast.error("Failed to save pet.");
    }
  }

  async function handleDelete() {
    if (!deleteConfirmPet) return;
    try {
      await deletePet.mutateAsync(deleteConfirmPet.id);
      toast.success(`${deleteConfirmPet.name} removed.`);
      setDeleteConfirmPet(null);
    } catch {
      toast.error("Failed to delete pet.");
    }
  }

  async function handleApprove(id: bigint) {
    try {
      await approveReq.mutateAsync(id);
      toast.success("Request approved!");
    } catch {
      toast.error("Failed to approve.");
    }
  }

  async function handleReject(id: bigint) {
    try {
      await rejectReq.mutateAsync(id);
      toast.success("Request rejected.");
    } catch {
      toast.error("Failed to reject.");
    }
  }

  const totalPets = pets.length;
  const availablePets = pets.filter(
    (p) => p.status === PetStatus.available,
  ).length;
  const pendingPets = pets.filter((p) => p.status === PetStatus.pending).length;
  const adoptedPets = pets.filter((p) => p.status === PetStatus.adopted).length;

  function handleLogout() {
    clearStoredUser();
    navigate({ to: "/" });
  }

  const formMutating = addPet.isPending || updatePet.isPending;

  return (
    <div className="min-h-screen paw-bg">
      {/* Header */}
      <header className="bg-surface border-b border-border sticky top-0 z-10 shadow-xs">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PawPrint className="w-6 h-6 text-primary" />
            <span className="font-bold text-foreground">
              Pawsitive Connections
            </span>
            <span className="ml-2 bg-accent/10 text-accent text-xs px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:block text-sm text-muted-foreground">
              Welcome, <strong className="text-foreground">{user?.name}</strong>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-destructive transition-colors"
              data-ocid="admin.logout_button"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage pets, requests, and adoption status
          </p>
        </div>

        <Tabs defaultValue="pets" data-ocid="admin.tab">
          <TabsList className="bg-card border border-border rounded-full p-1 mb-8 h-auto">
            <TabsTrigger
              value="pets"
              className="rounded-full px-5 py-2 text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              data-ocid="admin.manage_pets_tab"
            >
              <Dog className="w-4 h-4 mr-1.5" /> Manage Pets
            </TabsTrigger>
            <TabsTrigger
              value="requests"
              className="rounded-full px-5 py-2 text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              data-ocid="admin.requests_tab"
            >
              <Clock className="w-4 h-4 mr-1.5" /> Adoption Requests
            </TabsTrigger>
            <TabsTrigger
              value="tracker"
              className="rounded-full px-5 py-2 text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              data-ocid="admin.tracker_tab"
            >
              <BarChart3 className="w-4 h-4 mr-1.5" /> Pet Status Tracker
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Manage Pets */}
          <TabsContent value="pets">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-foreground">All Pets</h2>
              <button
                type="button"
                onClick={openAdd}
                className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2 rounded-full text-sm font-semibold hover:opacity-90 transition-opacity"
                data-ocid="admin.add_pet_button"
              >
                <Plus className="w-4 h-4" /> Add New Pet
              </button>
            </div>

            {petsLoading ? (
              <div
                className="text-center py-12 text-muted-foreground"
                data-ocid="admin.pets_loading_state"
              >
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                Loading pets...
              </div>
            ) : pets.length === 0 ? (
              <div
                className="text-center py-12 text-muted-foreground bg-card rounded-2xl border border-border"
                data-ocid="admin.pets_empty_state"
              >
                <Dog className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No pets yet</p>
                <p className="text-sm">Add your first pet to get started.</p>
              </div>
            ) : (
              <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-card">
                <div className="overflow-x-auto">
                  <table
                    className="w-full text-sm"
                    data-ocid="admin.pets_table"
                  >
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Image
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Name
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Breed
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Species
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Age
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Gender
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Weight
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Status
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {pets.map((pet, idx) => (
                        <motion.tr
                          key={pet.id.toString()}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: idx * 0.05 }}
                          className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                          data-ocid={`admin.pet_row.${idx + 1}`}
                        >
                          <td className="px-4 py-3">
                            <img
                              src={
                                pet.imageUrl ||
                                "/assets/generated/pet-golden-retriever.dim_400x300.jpg"
                              }
                              alt={pet.name}
                              className="w-12 h-12 rounded-xl object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  "/assets/generated/pet-golden-retriever.dim_400x300.jpg";
                              }}
                            />
                          </td>
                          <td className="px-4 py-3 font-medium text-foreground">
                            {pet.name}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {pet.breed}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {pet.species}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {Number(pet.age)}yr
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {pet.gender}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {pet.weight}
                          </td>
                          <td className="px-4 py-3">
                            <PetStatusBadge status={pet.status} />
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => openEdit(pet)}
                                className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                                data-ocid={`admin.pet_edit_button.${idx + 1}`}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmPet(pet)}
                                className="p-1.5 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
                                data-ocid={`admin.pet_delete_button.${idx + 1}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Tab 2: Adoption Requests */}
          <TabsContent value="requests">
            <h2 className="text-xl font-bold text-foreground mb-5">
              Adoption Requests
            </h2>
            {reqLoading ? (
              <div
                className="text-center py-12 text-muted-foreground"
                data-ocid="admin.requests_loading_state"
              >
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                Loading requests...
              </div>
            ) : requests.length === 0 ? (
              <div
                className="text-center py-12 text-muted-foreground bg-card rounded-2xl border border-border"
                data-ocid="admin.requests_empty_state"
              >
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No adoption requests yet</p>
              </div>
            ) : (
              <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-card">
                <div className="overflow-x-auto">
                  <table
                    className="w-full text-sm"
                    data-ocid="admin.requests_table"
                  >
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Request ID
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Pet ID
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Pet Name
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Requester
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Status
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((req, idx) => {
                        const pet = pets.find((p) => p.id === req.petId);
                        return (
                          <tr
                            key={req.id.toString()}
                            className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                            data-ocid={`admin.request_row.${idx + 1}`}
                          >
                            <td className="px-4 py-3 text-muted-foreground">
                              #{req.id.toString()}
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">
                              #{req.petId.toString()}
                            </td>
                            <td className="px-4 py-3 font-medium text-foreground">
                              {pet?.name ?? "Unknown"}
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">
                              {req.userEmail}
                            </td>
                            <td className="px-4 py-3">
                              <AdoptionStatusBadge status={req.status} />
                            </td>
                            <td className="px-4 py-3">
                              {req.status === AdoptionStatus.pending && (
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleApprove(req.id)}
                                    disabled={approveReq.isPending}
                                    className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 hover:bg-emerald-600 hover:text-white text-xs font-medium transition-colors disabled:opacity-50"
                                    data-ocid={`admin.approve_button.${idx + 1}`}
                                  >
                                    <CheckCircle className="w-3 h-3" /> Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleReject(req.id)}
                                    disabled={rejectReq.isPending}
                                    className="flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 text-red-700 hover:bg-red-600 hover:text-white text-xs font-medium transition-colors disabled:opacity-50"
                                    data-ocid={`admin.reject_button.${idx + 1}`}
                                  >
                                    <XCircle className="w-3 h-3" /> Reject
                                  </button>
                                </div>
                              )}
                              {req.status !== AdoptionStatus.pending && (
                                <span className="text-xs text-muted-foreground">
                                  —
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Tab 3: Pet Status Tracker */}
          <TabsContent value="tracker">
            <h2 className="text-xl font-bold text-foreground mb-5">
              Pet Status Tracker
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                {
                  label: "Total Pets",
                  value: totalPets,
                  color: "bg-primary/10 text-primary",
                },
                {
                  label: "Available",
                  value: availablePets,
                  color: "bg-emerald-100 text-emerald-700",
                },
                {
                  label: "Pending Adoption",
                  value: pendingPets,
                  color: "bg-amber-100 text-amber-700",
                },
                {
                  label: "Adopted",
                  value: adoptedPets,
                  color: "bg-slate-100 text-slate-600",
                },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="bg-card rounded-2xl border border-border p-5 shadow-card"
                  data-ocid={`admin.stat_card.${i + 1}`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold mb-2 ${stat.color}`}
                  >
                    {stat.value}
                  </div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </motion.div>
              ))}
            </div>

            {pets.length === 0 ? (
              <div
                className="text-center py-12 text-muted-foreground bg-card rounded-2xl border border-border"
                data-ocid="admin.tracker_empty_state"
              >
                <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No pets to track</p>
              </div>
            ) : (
              <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-card">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Pet
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Breed
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Species
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Age
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Weight
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Gender
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {pets.map((pet, idx) => (
                        <tr
                          key={pet.id.toString()}
                          className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                          data-ocid={`admin.tracker_row.${idx + 1}`}
                        >
                          <td className="px-4 py-3 font-medium text-foreground">
                            <div className="flex items-center gap-3">
                              <img
                                src={
                                  pet.imageUrl ||
                                  "/assets/generated/pet-golden-retriever.dim_400x300.jpg"
                                }
                                alt={pet.name}
                                className="w-8 h-8 rounded-lg object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    "/assets/generated/pet-golden-retriever.dim_400x300.jpg";
                                }}
                              />
                              {pet.name}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {pet.breed}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {pet.species}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {Number(pet.age)}yr
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {pet.weight}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {pet.gender}
                          </td>
                          <td className="px-4 py-3">
                            <PetStatusBadge status={pet.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Add/Edit Pet Dialog */}
      <Dialog
        open={!!petDialog}
        onOpenChange={(open) => !open && setPetDialog(null)}
      >
        <DialogContent
          className="max-w-lg rounded-2xl max-h-[90vh] overflow-y-auto"
          data-ocid="admin.pet_dialog"
        >
          <DialogHeader>
            <DialogTitle>
              {petDialog === "add" ? "Add New Pet" : "Edit Pet"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="pet-name"
                  className="block text-sm font-medium text-foreground mb-1"
                >
                  Name *
                </label>
                <input
                  id="pet-name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Buddy"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  data-ocid="admin.pet_name_input"
                />
              </div>
              <div>
                <label
                  htmlFor="pet-breed"
                  className="block text-sm font-medium text-foreground mb-1"
                >
                  Breed *
                </label>
                <input
                  id="pet-breed"
                  value={form.breed}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, breed: e.target.value }))
                  }
                  placeholder="Golden Retriever"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  data-ocid="admin.pet_breed_input"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="pet-species"
                  className="block text-sm font-medium text-foreground mb-1"
                >
                  Species
                </label>
                <input
                  id="pet-species"
                  value={form.species}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, species: e.target.value }))
                  }
                  placeholder="Dog"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  data-ocid="admin.pet_species_input"
                />
              </div>
              <div>
                <label
                  htmlFor="pet-weight"
                  className="block text-sm font-medium text-foreground mb-1"
                >
                  Weight
                </label>
                <input
                  id="pet-weight"
                  value={form.weight}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, weight: e.target.value }))
                  }
                  placeholder="e.g. 5kg"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  data-ocid="admin.pet_weight_input"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="pet-age"
                  className="block text-sm font-medium text-foreground mb-1"
                >
                  Age (years) *
                </label>
                <input
                  id="pet-age"
                  type="number"
                  min="0"
                  value={form.age}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, age: e.target.value }))
                  }
                  placeholder="2"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  data-ocid="admin.pet_age_input"
                />
              </div>
              <div>
                <label
                  htmlFor="pet-gender"
                  className="block text-sm font-medium text-foreground mb-1"
                >
                  Gender
                </label>
                <Select
                  value={form.gender}
                  onValueChange={(v) => setForm((p) => ({ ...p, gender: v }))}
                >
                  <SelectTrigger
                    id="pet-gender"
                    className="rounded-xl"
                    data-ocid="admin.pet_gender_select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {petDialog === "edit" && (
              <div>
                <label
                  htmlFor="pet-status"
                  className="block text-sm font-medium text-foreground mb-1"
                >
                  Status
                </label>
                <Select
                  value={form.status}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, status: v as PetStatus }))
                  }
                >
                  <SelectTrigger
                    id="pet-status"
                    className="rounded-xl"
                    data-ocid="admin.pet_status_select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={PetStatus.available}>
                      Available
                    </SelectItem>
                    <SelectItem value={PetStatus.pending}>Pending</SelectItem>
                    <SelectItem value={PetStatus.adopted}>Adopted</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <label
                htmlFor="pet-image-upload"
                className="block text-sm font-medium text-foreground mb-1"
              >
                Pet Image
              </label>
              {form.imageUrl && (
                <div className="relative mb-2 inline-block">
                  <img
                    src={form.imageUrl}
                    alt="Preview"
                    className="w-24 h-24 rounded-xl object-cover border border-border"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, imageUrl: "" }))}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-destructive text-destructive-foreground rounded-full text-xs flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              )}
              <label
                htmlFor="pet-image-upload"
                className="flex items-center gap-2 cursor-pointer w-full px-3 py-2 rounded-xl border border-dashed border-border bg-muted/30 text-muted-foreground text-sm hover:bg-muted/60 transition-colors"
                data-ocid="admin.pet_image_input"
              >
                <Upload className="w-4 h-4 flex-shrink-0" />
                <span>
                  {form.imageUrl ? "Change image" : "Upload image from device"}
                </span>
                <input
                  id="pet-image-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      setForm((p) => ({
                        ...p,
                        imageUrl: ev.target?.result as string,
                      }));
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
            </div>
            <div>
              <label
                htmlFor="pet-description"
                className="block text-sm font-medium text-foreground mb-1"
              >
                Description
              </label>
              <textarea
                id="pet-description"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                rows={3}
                placeholder="Tell us about this pet..."
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                data-ocid="admin.pet_description_textarea"
              />
            </div>
            <div>
              <label
                htmlFor="pet-vaccination"
                className="block text-sm font-medium text-foreground mb-1"
              >
                Vaccination History
              </label>
              <textarea
                id="pet-vaccination"
                value={form.vaccinationHistory}
                onChange={(e) =>
                  setForm((p) => ({ ...p, vaccinationHistory: e.target.value }))
                }
                rows={2}
                placeholder="e.g. Rabies (2024), Distemper (2023)"
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                data-ocid="admin.pet_vaccination_textarea"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <button
              type="button"
              onClick={() => setPetDialog(null)}
              className="px-5 py-2 rounded-full border border-border text-sm font-medium hover:bg-muted transition-colors"
              data-ocid="admin.pet_cancel_button"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmitPet}
              disabled={formMutating}
              className="px-5 py-2 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center gap-2"
              data-ocid="admin.pet_save_button"
            >
              {formMutating && <Loader2 className="w-4 h-4 animate-spin" />}
              {petDialog === "add" ? "Add Pet" : "Save Changes"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <AlertDialog
        open={!!deleteConfirmPet}
        onOpenChange={(open) => !open && setDeleteConfirmPet(null)}
      >
        <AlertDialogContent
          className="rounded-2xl"
          data-ocid="admin.delete_dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {deleteConfirmPet?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this pet from the system. This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="rounded-full"
              data-ocid="admin.delete_cancel_button"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="admin.delete_confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Footer */}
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
