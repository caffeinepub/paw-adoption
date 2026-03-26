import Text "mo:core/Text";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";



actor {
  // Types
  public type User = {
    email : Text;
    password : Text;
    name : Text;
    role : AccessControl.UserRole;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    role : AccessControl.UserRole;
  };

  public type Pet = {
    id : Nat;
    name : Text;
    breed : Text;
    species : Text;
    age : Nat;
    gender : Text;
    weight : Text;
    description : Text;
    imageUrl : Text;
    vaccinationHistory : Text;
    status : PetStatus;
  };

  public type PetStatus = {
    #available;
    #pending;
    #adopted;
  };

  public type AdoptionRequest = {
    id : Nat;
    userEmail : Text;
    petId : Nat;
    status : AdoptionStatus;
  };

  public type AdoptionStatus = {
    #pending;
    #approved;
    #rejected;
  };

  // Comparison modules
  module User {
    public func compare(user1 : User, user2 : User) : Order.Order {
      Text.compare(user1.email, user2.email);
    };
  };

  module Pet {
    public func compare(pet1 : Pet, pet2 : Pet) : Order.Order {
      Nat.compare(pet1.id, pet2.id);
    };
  };

  module AdoptionRequest {
    public func compare(request1 : AdoptionRequest, request2 : AdoptionRequest) : Order.Order {
      Nat.compare(request1.id, request2.id);
    };
  };

  // State
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let users = Map.empty<Text, User>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let emailToPrincipal = Map.empty<Text, Principal>();
  let pets = Map.empty<Nat, Pet>();
  let adoptionRequests = Map.empty<Nat, AdoptionRequest>();
  var petIdCounter = 1;
  var requestIdCounter = 1;

  // Helper function to seed admin and pets
  func seedAdminAndPets() {
    let adminEmail = "shruti@gmail.com";

    switch (users.get(adminEmail)) {
      case (null) {
        let adminUser : User = {
          email = adminEmail;
          password = "Shruti1111";
          name = "Shruti";
          role = #admin;
        };
        users.add(adminEmail, adminUser);
      };
      case (?_) { /* Admin already exists */ };
    };

    if (pets.size() == 0) {
      let petSeedData = [
        // Dogs
        {
          name = "Max";
          breed = "Golden Retriever";
          species = "Dog";
          age = 2;
          gender = "Male";
          weight = "30kg";
          description = "Friendly golden retriever, loves playing fetch. Great family dog.";
          imageUrl = "/assets/generated/pet-golden-retriever.dim_400x300.jpg";
          vaccinationHistory = "Rabies (2024), Distemper (2023), Parvovirus (2023)";
          status = #available;
        },
        {
          name = "Bella";
          breed = "Siberian Husky";
          species = "Dog";
          age = 4;
          gender = "Female";
          weight = "25kg";
          description = "Energetic husky with striking blue eyes. Good with kids and loves outdoor adventures.";
          imageUrl = "/assets/generated/pet-husky.dim_400x300.jpg";
          vaccinationHistory = "Rabies (2024), Distemper (2023)";
          status = #available;
        },
        {
          name = "Rex";
          breed = "German Shepherd";
          species = "Dog";
          age = 3;
          gender = "Male";
          weight = "35kg";
          description = "Loyal and intelligent German Shepherd. Well-trained and great with families.";
          imageUrl = "/assets/generated/pet-german-shepherd.dim_400x300.jpg";
          vaccinationHistory = "Rabies (2024), Distemper (2024), Parvovirus (2023)";
          status = #available;
        },
        {
          name = "Charlie";
          breed = "Labrador Retriever";
          species = "Dog";
          age = 1;
          gender = "Male";
          weight = "22kg";
          description = "Playful Labrador puppy full of energy. Loves swimming and learning new tricks.";
          imageUrl = "/assets/generated/pet-labrador.dim_400x300.jpg";
          vaccinationHistory = "Rabies (2024), Distemper (2024)";
          status = #available;
        },
        {
          name = "Daisy";
          breed = "Beagle";
          species = "Dog";
          age = 2;
          gender = "Female";
          weight = "12kg";
          description = "Curious and cheerful Beagle. Excellent nose, loves to explore and cuddle.";
          imageUrl = "/assets/generated/pet-beagle.dim_400x300.jpg";
          vaccinationHistory = "Rabies (2023), Distemper (2023)";
          status = #available;
        },
        // Cats
        {
          name = "Whiskers";
          breed = "Siamese";
          species = "Cat";
          age = 3;
          gender = "Male";
          weight = "4kg";
          description = "Playful Siamese cat who loves to climb and explore. Friendly with other cats.";
          imageUrl = "/assets/generated/pet-tabby-cat.dim_400x300.jpg";
          vaccinationHistory = "Rabies (2024), Feline leukemia (2023)";
          status = #available;
        },
        {
          name = "Luna";
          breed = "Persian";
          species = "Cat";
          age = 5;
          gender = "Female";
          weight = "6kg";
          description = "Gentle Persian cat with a luxurious coat. Enjoys being brushed and is very affectionate.";
          imageUrl = "/assets/generated/pet-persian-cat.dim_400x300.jpg";
          vaccinationHistory = "Rabies (2024), Feline leukemia (2024), Lymes (2023)";
          status = #available;
        },
        {
          name = "Milo";
          breed = "Orange Tabby";
          species = "Cat";
          age = 1;
          gender = "Male";
          weight = "3kg";
          description = "Energetic orange kitten who loves to play. Gets along well with children.";
          imageUrl = "/assets/generated/pet-orange-kitten.dim_400x300.jpg";
          vaccinationHistory = "Rabies (2024), Feline leukemia (2024)";
          status = #available;
        },
        // Rabbits
        {
          name = "Thumper";
          breed = "Mini Lop";
          species = "Rabbit";
          age = 1;
          gender = "Male";
          weight = "1.5kg";
          description = "Adorable white rabbit with floppy ears. Loves carrots and is great with children.";
          imageUrl = "/assets/generated/pet-white-rabbit.dim_400x300.jpg";
          vaccinationHistory = "VHD (2024), Myxomatosis (2024)";
          status = #available;
        },
        {
          name = "Snowball";
          breed = "Angora";
          species = "Rabbit";
          age = 2;
          gender = "Female";
          weight = "2kg";
          description = "Fluffy Angora rabbit with soft white and grey fur. Calm and loves to be held.";
          imageUrl = "/assets/generated/pet-angora-rabbit.dim_400x300.jpg";
          vaccinationHistory = "VHD (2023), Myxomatosis (2023)";
          status = #available;
        },
        // Parrot
        {
          name = "Polly";
          breed = "African Grey";
          species = "Parrot";
          age = 10;
          gender = "Female";
          weight = "0.45kg";
          description = "Talkative African Grey parrot. Knows many words and phrases. Friendly with visitors.";
          imageUrl = "/assets/generated/pet-parrot.dim_400x300.jpg";
          vaccinationHistory = "Annual checkup (2024)";
          status = #available;
        },
        {
          name = "Rio";
          breed = "Macaw";
          species = "Parrot";
          age = 5;
          gender = "Male";
          weight = "0.9kg";
          description = "Vibrant and colorful Macaw with brilliant red, blue and green feathers. Very social and loves attention.";
          imageUrl = "/assets/generated/pet-macaw.dim_400x300.jpg";
          vaccinationHistory = "Annual checkup (2024)";
          status = #available;
        },
        // Guinea Pig
        {
          name = "Peanut";
          breed = "Abyssinian";
          species = "Guinea Pig";
          age = 2;
          gender = "Male";
          weight = "1.2kg";
          description = "Cute guinea pig who loves to squeak when he sees food. Very social and friendly.";
          imageUrl = "/assets/generated/pet-guinea-pig.dim_400x300.jpg";
          vaccinationHistory = "Annual checkup (2023)";
          status = #available;
        },
        // Hamster
        {
          name = "Nibbles";
          breed = "Syrian";
          species = "Hamster";
          age = 1;
          gender = "Female";
          weight = "0.06kg";
          description = "Small Syrian hamster who loves running on her wheel. Easy to care for and very entertaining.";
          imageUrl = "/assets/generated/pet-hamster.dim_400x300.jpg";
          vaccinationHistory = "Annual checkup (2024)";
          status = #available;
        },
      ];

      for (petData in petSeedData.values()) {
        let newPet : Pet = {
          id = petIdCounter;
          name = petData.name;
          breed = petData.breed;
          species = petData.species;
          age = petData.age;
          gender = petData.gender;
          weight = petData.weight;
          description = petData.description;
          imageUrl = petData.imageUrl;
          vaccinationHistory = petData.vaccinationHistory;
          status = petData.status;
        };
        pets.add(petIdCounter, newPet);
        petIdCounter += 1;
      };
    };
  };

  public shared ({ caller }) func seed() : async () {
    seedAdminAndPets();
  };

  system func postupgrade() {
    seedAdminAndPets();
  };

  // User Profiles
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    userProfiles.add(caller, profile);
  };

  // Auth and User Management
  public query ({ caller }) func login(email : Text, password : Text) : async ?User {
    switch (users.get(email)) {
      case (?user) {
        if (user.password == password) { ?user } else { null };
      };
      case (null) { null };
    };
  };

  public shared ({ caller }) func createUser(name : Text, email : Text, password : Text) : async () {
    if (users.containsKey(email)) {
      Runtime.trap("Email already registered");
    };
    let newUser : User = {
      email;
      password;
      name;
      role = #user;
    };
    users.add(email, newUser);
    let profile : UserProfile = {
      name;
      email;
      role = #user;
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserName(email : Text) : async ?Text {
    switch (users.get(email)) {
      case (?user) { ?user.name };
      case (null) { null };
    };
  };

  public query ({ caller }) func getUser(email : Text) : async ?User {
    switch (users.get(email)) {
      case (?user) { ?user };
      case (null) { null };
    };
  };

  // Pet management - no principal checks (email/password auth used at app level)
  public shared ({ caller }) func addPet(name : Text, breed : Text, species : Text, age : Nat, gender : Text, weight : Text, description : Text, imageUrl : Text, vaccinationHistory : Text) : async Nat {
    let petId = petIdCounter;
    let newPet : Pet = {
      id = petId;
      name;
      breed;
      species;
      age;
      gender;
      weight;
      description;
      imageUrl;
      vaccinationHistory;
      status = #available;
    };
    pets.add(petId, newPet);
    petIdCounter += 1;
    petId;
  };

  public query ({ caller }) func getAllPets() : async [Pet] {
    pets.values().toArray().sort();
  };

  public query ({ caller }) func getPet(petId : Nat) : async ?Pet {
    pets.get(petId);
  };

  public shared ({ caller }) func updatePet(petId : Nat, name : Text, breed : Text, species : Text, age : Nat, gender : Text, weight : Text, description : Text, imageUrl : Text, vaccinationHistory : Text, status : PetStatus) : async () {
    switch (pets.get(petId)) {
      case (null) { Runtime.trap("Pet not found") };
      case (?pet) {
        let updatedPet : Pet = {
          id = petId;
          name;
          breed;
          species;
          age;
          gender;
          weight;
          description;
          imageUrl;
          vaccinationHistory;
          status;
        };
        pets.add(petId, updatedPet);
      };
    };
  };

  public shared ({ caller }) func deletePet(petId : Nat) : async () {
    switch (pets.get(petId)) {
      case (null) { Runtime.trap("Pet not found") };
      case (?pet) {
        pets.remove(petId);
      };
    };
  };

  // Adoption Requests
  public shared ({ caller }) func createAdoptionRequestByEmail(userEmail : Text, petId : Nat, userName : Text) : async Nat {
    switch (users.get(userEmail)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) {
        switch (pets.get(petId)) {
          case (null) { Runtime.trap("Pet not found") };
          case (?pet) {
            if (pet.status != #available) {
              Runtime.trap("Pet is not available for adoption");
            };
            let requestId = requestIdCounter;
            let newRequest : AdoptionRequest = {
              id = requestId;
              userEmail;
              petId;
              status = #pending;
            };
            adoptionRequests.add(requestId, newRequest);
            let updatedPet : Pet = {
              id = pet.id;
              name = pet.name;
              breed = pet.breed;
              species = pet.species;
              age = pet.age;
              gender = pet.gender;
              weight = pet.weight;
              description = pet.description;
              imageUrl = pet.imageUrl;
              vaccinationHistory = pet.vaccinationHistory;
              status = #pending;
            };
            pets.add(petId, updatedPet);
            requestIdCounter += 1;
            requestId;
          };
        };
      };
    };
  };

  public shared ({ caller }) func createAdoptionRequest(user : Principal, petId : Nat, userName : Text) : async Nat {
    switch (userProfiles.get(user)) {
      case (null) { Runtime.trap("User not found") };
      case (?userProfile) {
        await createAdoptionRequestByEmail(userProfile.email, petId, userName);
      };
    };
  };

  public query ({ caller }) func getAllRequests() : async [AdoptionRequest] {
    // No principal check - admin authenticated at app level via email/password
    let pendingRequests = List.empty<AdoptionRequest>();
    let approvedRequests = List.empty<AdoptionRequest>();
    let rejectedRequests = List.empty<AdoptionRequest>();

    for (request in adoptionRequests.values()) {
      switch (request.status) {
        case (#pending) { pendingRequests.add(request) };
        case (#approved) { approvedRequests.add(request) };
        case (#rejected) { rejectedRequests.add(request) };
      };
    };

    let sortedPending = pendingRequests.toArray().sort();
    let sortedApproved = approvedRequests.toArray().sort();
    let sortedRejected = rejectedRequests.toArray().sort();

    sortedPending.concat(sortedApproved).concat(sortedRejected);
  };

  public query ({ caller }) func getRequestsByEmail(email : Text) : async [AdoptionRequest] {
    let userRequests = List.empty<AdoptionRequest>();
    for (request in adoptionRequests.values()) {
      if (request.userEmail == email) {
        userRequests.add(request);
      };
    };
    userRequests.toArray().sort();
  };

  public query ({ caller }) func getRequest(requestId : Nat) : async ?AdoptionRequest {
    adoptionRequests.get(requestId);
  };

  public shared ({ caller }) func approveRequest(requestId : Nat) : async () {
    switch (adoptionRequests.get(requestId)) {
      case (null) { Runtime.trap("Request not found") };
      case (?request) {
        switch (pets.get(request.petId)) {
          case (null) { Runtime.trap("Pet not found") };
          case (?pet) {
            if (pet.status != #pending) {
              Runtime.trap("Pet is not pending for adoption");
            };
            let updatedRequest : AdoptionRequest = {
              id = request.id;
              userEmail = request.userEmail;
              petId = request.petId;
              status = #approved;
            };
            adoptionRequests.add(requestId, updatedRequest);
            let updatedPet : Pet = {
              id = pet.id;
              name = pet.name;
              breed = pet.breed;
              species = pet.species;
              age = pet.age;
              gender = pet.gender;
              weight = pet.weight;
              description = pet.description;
              imageUrl = pet.imageUrl;
              vaccinationHistory = pet.vaccinationHistory;
              status = #adopted;
            };
            pets.add(pet.id, updatedPet);
          };
        };
      };
    };
  };

  public shared ({ caller }) func rejectRequest(requestId : Nat) : async () {
    switch (adoptionRequests.get(requestId)) {
      case (null) { Runtime.trap("Request not found") };
      case (?request) {
        switch (pets.get(request.petId)) {
          case (null) { Runtime.trap("Pet not found") };
          case (?pet) {
            if (pet.status != #pending) {
              Runtime.trap("Pet is not pending for adoption");
            };
            let updatedRequest : AdoptionRequest = {
              id = request.id;
              userEmail = request.userEmail;
              petId = request.petId;
              status = #rejected;
            };
            adoptionRequests.add(requestId, updatedRequest);
            let updatedPet : Pet = {
              id = pet.id;
              name = pet.name;
              breed = pet.breed;
              species = pet.species;
              age = pet.age;
              gender = pet.gender;
              weight = pet.weight;
              description = pet.description;
              imageUrl = pet.imageUrl;
              vaccinationHistory = pet.vaccinationHistory;
              status = #available;
            };
            pets.add(pet.id, updatedPet);
          };
        };
      };
    };
  };

};
