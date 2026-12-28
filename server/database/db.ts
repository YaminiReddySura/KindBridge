import fs from "fs";
import path from "path";
import bcryptjs from "bcryptjs";

// Database file path
const DB_DIR = path.join(process.cwd(), "server", "database");
const DB_FILE = path.join(DB_DIR, "db.json");

// Define interfaces for our entities
export interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
  role: "user" | "admin";
  avatar?: string;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  created_at: string;
}

export interface Campaign {
  id: number;
  title: string;
  description: string;
  goal_amount: number;
  raised_amount: number;
  category_id: number;
  image_url: string;
  deadline: string;
  status: "active" | "completed" | "paused";
  created_at: string;
}

export interface Donation {
  id: number;
  campaign_id: number;
  user_id: number | null;
  amount: number;
  donor_name: string;
  donor_email: string;
  payment_method: string;
  transaction_id: string;
  status: "success" | "pending" | "failed";
  receipt_number: string;
  created_at: string;
}

export interface Volunteer {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: string;
  campaign_id?: number | null;
  location: string;
  hours_contributed: number;
  status: "active" | "registered";
  avatar?: string;
  message?: string;
  created_at: string;
}

interface DatabaseSchema {
  users: User[];
  categories: Category[];
  campaigns: Campaign[];
  donations: Donation[];
  volunteers: Volunteer[];
}

class DatabaseEngine {
  private data: DatabaseSchema = {
    users: [],
    categories: [],
    campaigns: [],
    donations: [],
    volunteers: [],
  };

  constructor() {
    this.initDatabase();
  }

  private initDatabase() {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const fileContent = fs.readFileSync(DB_FILE, "utf-8");
        this.data = JSON.parse(fileContent);
        if (!this.data.volunteers || this.data.volunteers.length === 0) {
          this.data.volunteers = this.getDefaultVolunteers();
          this.save();
        }
        return;
      } catch (err) {
        console.error("Failed to parse DB file, reinitializing...", err);
      }
    }

    // Seed database if file doesn't exist or is corrupted
    this.seedDatabase();
  }

  private seedDatabase() {
    console.log("Seeding database with default records...");

    const salt = bcryptjs.genSaltSync(10);
    const adminPassword = bcryptjs.hashSync("admin123", salt);
    const donorPassword = bcryptjs.hashSync("donor123", salt);

    const users: User[] = [
      {
        id: 1,
        name: "System Administrator",
        email: "admin@ngo.org",
        password: adminPassword,
        role: "admin",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=admin",
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        name: "John Doe",
        email: "donor@gmail.com",
        password: donorPassword,
        role: "user",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=donor",
        created_at: new Date().toISOString(),
      },
    ];

    const categories: Category[] = [
      {
        id: 1,
        name: "Education Support",
        description: "Providing learning materials, scholarships, and support for underprivileged children.",
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        name: "Healthcare & Medical",
        description: "Funding urgent surgeries, medicine, mobile clinics, and hospital support.",
        created_at: new Date().toISOString(),
      },
      {
        id: 3,
        name: "Disaster Relief",
        description: "Immediate distribution of food, water, tents, and clothes to disaster areas.",
        created_at: new Date().toISOString(),
      },
      {
        id: 4,
        name: "Clean Water & Sanitation",
        description: "Constructing deep tube wells, water filters, and toilets in rural communities.",
        created_at: new Date().toISOString(),
      },
      {
        id: 5,
        name: "Environment & Animal Welfare",
        description: "Tree planting drives, clean-up initiatives, and rescue shelters for stray animals.",
        created_at: new Date().toISOString(),
      },
    ];

    const campaigns: Campaign[] = [
      {
        id: 1,
        title: "Educate 100 Children in Rural Villages",
        description: "This campaign aims to build primary learning facilities, supply free books, and fund annual tuition for 100 children living in highly remote farming communities. By giving them the gift of literacy, we are helping break the multi-generational cycle of poverty.",
        goal_amount: 15000,
        raised_amount: 8450,
        category_id: 1,
        image_url: "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1000&auto=format&fit=crop",
        deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 60 days from now
        status: "active",
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        title: "Emergency Medical Supplies for Pediatric Clinic",
        description: "We are sourcing critical neonatal ventilators, children-dose antibiotics, and testing kits for low-income public clinics. Your donation will directly support immediate life-saving treatments for children facing emergency medical issues.",
        goal_amount: 20000,
        raised_amount: 14200,
        category_id: 2,
        image_url: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?q=80&w=1000&auto=format&fit=crop",
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 30 days from now
        status: "active",
        created_at: new Date().toISOString(),
      },
      {
        id: 3,
        title: "Flood Relief & Hot Meals Distribution",
        description: "Following the devastating storms in low-lying delta regions, over 10,000 families are displaced. Our team is actively supplying clean bottled water, blankets, emergency shelters, and cooking hot meals daily on the ground.",
        goal_amount: 10000,
        raised_amount: 9100,
        category_id: 3,
        image_url: "https://images.unsplash.com/photo-1593113598332-cd288d649433?q=80&w=1000&auto=format&fit=crop",
        deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 15 days from now
        status: "active",
        created_at: new Date().toISOString(),
      },
      {
        id: 4,
        title: "Clean Water Borewell Project in Dry Areas",
        description: "Families in drought-affected villages travel over 5 kilometers daily just to fetch unhygienic water. This campaign funds the geological survey, deep drilling, solar-powered pumping, and plumbing lines for local water stands.",
        goal_amount: 12000,
        raised_amount: 3200,
        category_id: 4,
        image_url: "https://images.unsplash.com/photo-1541976844346-f18aeac57b06?q=80&w=1000&auto=format&fit=crop",
        deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 45 days from now
        status: "active",
        created_at: new Date().toISOString(),
      },
      {
        id: 5,
        title: "Urban Tree Plantation & Green Corridor Drive",
        description: "Reducing carbon footprints and combating urban heat domes in densely populated cities. We are targeting to plant 5,000 native high-leaf saplings, establish small urban gardens, and create safe micro-ecosystems.",
        goal_amount: 5000,
        raised_amount: 1250,
        category_id: 5,
        image_url: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=1000&auto=format&fit=crop",
        deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 90 days from now
        status: "active",
        created_at: new Date().toISOString(),
      },
    ];

    const donations: Donation[] = [
      {
        id: 1,
        campaign_id: 1,
        user_id: 2,
        amount: 500,
        donor_name: "John Doe",
        donor_email: "donor@gmail.com",
        payment_method: "card",
        transaction_id: "TXN_83726481",
        status: "success",
        receipt_number: "RCP_2026_0001",
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 2,
        campaign_id: 2,
        user_id: 2,
        amount: 250,
        donor_name: "Sophia Martinez",
        donor_email: "sophia.m@example.org",
        payment_method: "paypal",
        transaction_id: "TXN_92047125",
        status: "success",
        receipt_number: "RCP_2026_0002",
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 3,
        campaign_id: 3,
        user_id: null,
        amount: 100,
        donor_name: "Michael Chang",
        donor_email: "m.chang@example.com",
        payment_method: "card",
        transaction_id: "TXN_18472947",
        status: "success",
        receipt_number: "RCP_2026_0003",
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 4,
        campaign_id: 2,
        user_id: null,
        amount: 125,
        donor_name: "Eleanor Vance",
        donor_email: "eleanor@example.org",
        payment_method: "upi",
        transaction_id: "TXN_O5XNZ9ANT",
        status: "success",
        receipt_number: "RCP_2026_0004",
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 5,
        campaign_id: 4,
        user_id: null,
        amount: 750,
        donor_name: "David & Sarah Miller",
        donor_email: "miller.family@example.net",
        payment_method: "netbanking",
        transaction_id: "TXN_48291048",
        status: "success",
        receipt_number: "RCP_2026_0005",
        created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 6,
        campaign_id: 1,
        user_id: null,
        amount: 350,
        donor_name: "Amara Okafor",
        donor_email: "amara.o@globalcare.org",
        payment_method: "card",
        transaction_id: "TXN_77491023",
        status: "success",
        receipt_number: "RCP_2026_0006",
        created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 7,
        campaign_id: 5,
        user_id: null,
        amount: 150,
        donor_name: "Liam O'Connor",
        donor_email: "liam.oc@greenfuture.org",
        payment_method: "upi",
        transaction_id: "TXN_99182301",
        status: "success",
        receipt_number: "RCP_2026_0007",
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 8,
        campaign_id: 3,
        user_id: null,
        amount: 500,
        donor_name: "Priya Patel",
        donor_email: "priya.p@charitypartners.com",
        payment_method: "card",
        transaction_id: "TXN_38192041",
        status: "success",
        receipt_number: "RCP_2026_0008",
        created_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      },
    ];

    const volunteers = this.getDefaultVolunteers();
    this.data = { users, categories, campaigns, donations, volunteers };
    this.save();
  }

  public save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (err) {
      console.error("Failed to write to DB file", err);
    }
  }

  // Users Helpers
  public getUsers(): User[] {
    return this.data.users;
  }

  public findUserById(id: number): User | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  public findUserByEmail(email: string): User | undefined {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  public addUser(user: Omit<User, "id" | "created_at">): User {
    const nextId = this.data.users.reduce((max, u) => Math.max(max, u.id), 0) + 1;
    const newUser: User = {
      ...user,
      id: nextId,
      created_at: new Date().toISOString(),
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  public updateUser(id: number, fields: Partial<Omit<User, "id" | "created_at"> & { password?: string }>): User | null {
    const userIndex = this.data.users.findIndex((u) => u.id === id);
    if (userIndex === -1) return null;

    this.data.users[userIndex] = {
      ...this.data.users[userIndex],
      ...fields,
    };
    this.save();
    return this.data.users[userIndex];
  }

  public deleteUser(id: number): boolean {
    const userIndex = this.data.users.findIndex((u) => u.id === id);
    if (userIndex === -1) return false;
    this.data.users.splice(userIndex, 1);
    this.save();
    return true;
  }

  // Categories Helpers
  public getCategories(): Category[] {
    return this.data.categories;
  }

  public addCategory(category: Omit<Category, "id" | "created_at">): Category {
    const nextId = this.data.categories.reduce((max, c) => Math.max(max, c.id), 0) + 1;
    const newCategory: Category = {
      ...category,
      id: nextId,
      created_at: new Date().toISOString(),
    };
    this.data.categories.push(newCategory);
    this.save();
    return newCategory;
  }

  // Campaigns Helpers
  public getCampaigns(): Campaign[] {
    return this.data.campaigns;
  }

  public findCampaignById(id: number): Campaign | undefined {
    return this.data.campaigns.find((c) => c.id === id);
  }

  public addCampaign(campaign: Omit<Campaign, "id" | "created_at" | "raised_amount">): Campaign {
    const nextId = this.data.campaigns.reduce((max, c) => Math.max(max, c.id), 0) + 1;
    const newCampaign: Campaign = {
      ...campaign,
      id: nextId,
      raised_amount: 0,
      created_at: new Date().toISOString(),
    };
    this.data.campaigns.push(newCampaign);
    this.save();
    return newCampaign;
  }

  public updateCampaign(id: number, fields: Partial<Omit<Campaign, "id" | "created_at">>): Campaign | null {
    const index = this.data.campaigns.findIndex((c) => c.id === id);
    if (index === -1) return null;

    this.data.campaigns[index] = {
      ...this.data.campaigns[index],
      ...fields,
    };
    this.save();
    return this.data.campaigns[index];
  }

  public deleteCampaign(id: number): boolean {
    const index = this.data.campaigns.findIndex((c) => c.id === id);
    if (index === -1) return false;
    this.data.campaigns.splice(index, 1);
    // Delete associated donations too or leave them
    this.save();
    return true;
  }

  // Donations Helpers
  public getDonations(): Donation[] {
    return this.data.donations;
  }

  public findDonationById(id: number): Donation | undefined {
    return this.data.donations.find((d) => d.id === id);
  }

  public findDonationByReceiptNumber(receiptNumber: string): Donation | undefined {
    if (!receiptNumber) return undefined;
    const clean = receiptNumber.trim().toUpperCase();
    return this.data.donations.find(
      (d) => d.receipt_number && d.receipt_number.trim().toUpperCase() === clean
    );
  }

  public addDonation(donation: Omit<Donation, "id" | "created_at" | "status" | "transaction_id" | "receipt_number">): Donation {
    const nextId = this.data.donations.reduce((max, d) => Math.max(max, d.id), 0) + 1;
    
    // Generate transaction id and receipt number
    const transaction_id = "TXN_" + Math.random().toString(36).substr(2, 9).toUpperCase();
    const receipt_number = "RCP_2026_" + String(nextId).padStart(4, "0");

    const newDonation: Donation = {
      ...donation,
      id: nextId,
      transaction_id,
      receipt_number,
      status: "success",
      created_at: new Date().toISOString(),
    };

    this.data.donations.push(newDonation);

    // Increment raised amount in campaign
    const campaignIndex = this.data.campaigns.findIndex((c) => c.id === donation.campaign_id);
    if (campaignIndex !== -1) {
      this.data.campaigns[campaignIndex].raised_amount += donation.amount;
      // Mark campaign completed if goal is reached
      if (this.data.campaigns[campaignIndex].raised_amount >= this.data.campaigns[campaignIndex].goal_amount) {
        this.data.campaigns[campaignIndex].status = "completed";
      }
    }

    this.save();
    return newDonation;
  }

  // Volunteers Helpers
  public getDefaultVolunteers(): Volunteer[] {
    return [
      {
        id: 1,
        name: "Maya Lin",
        email: "maya.lin@fieldcare.org",
        phone: "+1 (555) 234-5678",
        role: "Disaster Relief First Responder",
        campaign_id: 3,
        location: "Delta Flood District",
        hours_contributed: 140,
        status: "active",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=maya",
        message: "Passionate about logistics and rapid hot-meal delivery in flood zones.",
        created_at: "2026-08-10T10:00:00.000Z",
      },
      {
        id: 2,
        name: "Carlos Gomez",
        email: "carlos.g@waterrelief.org",
        phone: "+1 (555) 345-6789",
        role: "Clean Water Geological Surveyor",
        campaign_id: 4,
        location: "Arid Highland Region",
        hours_contributed: 215,
        status: "active",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=carlos",
        message: "Helping drill deep borewells and train local technicians on pump maintenance.",
        created_at: "2026-08-15T14:30:00.000Z",
      },
      {
        id: 3,
        name: "Aisha Diallo",
        email: "aisha.d@youthlearning.org",
        phone: "+1 (555) 456-7890",
        role: "Rural Literacy & STEM Tutor",
        campaign_id: 1,
        location: "Eastern Valley Classrooms",
        hours_contributed: 95,
        status: "active",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=aisha",
        message: "Teaching reading comprehension and digital literacy to village students.",
        created_at: "2026-09-01T09:15:00.000Z",
      },
      {
        id: 4,
        name: "Liam O'Connor",
        email: "liam.green@urbaneco.org",
        phone: "+1 (555) 567-8901",
        role: "Urban Plantation Drive Leader",
        campaign_id: 5,
        location: "Metropolitan Green Belt",
        hours_contributed: 80,
        status: "active",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=liam",
        message: "Coordinating weekend sapling planting drives and school tree nurseries.",
        created_at: "2026-09-05T11:45:00.000Z",
      },
      {
        id: 5,
        name: "Dr. Ravi Sharma",
        email: "ravi.med@volunteerdoc.org",
        phone: "+1 (555) 678-9012",
        role: "Pediatric Health Camp Physician",
        campaign_id: 2,
        location: "Community Health Clinic",
        hours_contributed: 160,
        status: "active",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ravi",
        message: "Conducting free pediatric check-ups and distributing children's multivitamins.",
        created_at: "2026-09-08T16:20:00.000Z",
      },
    ];
  }

  public getVolunteers(): Volunteer[] {
    if (!this.data.volunteers || this.data.volunteers.length === 0) {
      this.data.volunteers = this.getDefaultVolunteers();
      this.save();
    }
    return this.data.volunteers;
  }

  public addVolunteer(volunteerData: Omit<Volunteer, "id" | "created_at" | "status" | "hours_contributed" | "avatar">): Volunteer {
    const nextId = (this.data.volunteers || []).reduce((max, v) => Math.max(max, v.id), 0) + 1;
    const newVolunteer: Volunteer = {
      ...volunteerData,
      id: nextId,
      hours_contributed: 0,
      status: "registered",
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(volunteerData.name)}`,
      created_at: new Date().toISOString(),
    };

    if (!this.data.volunteers) {
      this.data.volunteers = [];
    }
    this.data.volunteers.push(newVolunteer);
    this.save();
    return newVolunteer;
  }
}

export const db = new DatabaseEngine();
