import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { motion } from "motion/react";
import { 
  Phone, Mail, MapPin, Ruler, Building2, PencilRuler, Home, 
  Calculator, HardHat, FileText, Landmark, ShieldCheck, 
  Clock, Users, Trophy, ArrowRight, Instagram, Linkedin, Facebook,
  MessageCircle, Quote, Search, Lightbulb, Construction, CheckCircle2, Loader2, AlertCircle
} from "lucide-react";
import { db, handleFirestoreError, OperationType } from "./lib/firebase";
import { collection, addDoc, Timestamp, doc, getDocFromCache, getDocFromServer, serverTimestamp } from "firebase/firestore";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";

/**
 * SHAIKH ENGINEERING & CONSTRUCTION
 * Professional Civil Engineering and Architectural Solutions
 */

// Test Firestore Connection as per Firebase Skill recommendation
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error: any) {
    if (error.message && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration: Client is offline.");
    }
  }
}
testConnection();

const SERVICES = [
  {
    title: "Building Plan",
    description: "Expertly crafted architectural blueprints tailored to your residential or commercial vision.",
    icon: Building2,
  },
  {
    title: "Structural Design",
    description: "Technical engineering precision ensuring maximum safety and structural longevity.",
    icon: PencilRuler,
  },
  {
    title: "3D Elevation",
    description: "Breathtaking photorealistic visualizations to experience your project before construction.",
    icon: Home,
  },
  {
    title: "Interior Designing",
    description: "Aesthetic and functional interior concepts that redefine modern living spaces.",
    icon: Ruler,
  },
  {
    title: "Estimation",
    description: "Accurate cost forecasting and material planning for streamlined project budgets.",
    icon: Calculator,
  },
  {
    title: "Construction",
    description: "Premium end-to-end construction services using superior materials and skilled labor.",
    icon: HardHat,
  },
  {
    title: "Guntewari Submission",
    description: "Professional management and submission of regulatory regularization documents.",
    icon: FileText,
  },
  {
    title: "plotting & Survey",
    description: "High-precision land measurement and site plotting for legal and technical clarity.",
    icon: Landmark,
  },
];

const PROJECTS = [
  {
    title: "Skyline Residences",
    category: "Luxury Apartment",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=2070&auto=format&fit=crop",
  },
  {
    title: "The Urban Tower",
    category: "Commercial Office",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop",
  },
  {
    title: "Modern Complex",
    category: "Structural Design",
    image: "https://images.unsplash.com/photo-1503387762-592dee58c160?q=80&w=2070&auto=format&fit=crop",
  },
  {
    title: "Industrial Hub",
    category: "Turnkey Project",
    image: "https://images.unsplash.com/photo-1516937941344-00b4e0337589?q=80&w=2070&auto=format&fit=crop",
  },
];

const STATS = [
  { label: "Projects Completed", value: "250+" },
  { label: "Expert Engineers", value: "15+" },
  { label: "Awards Won", value: "12" },
  { label: "Customer Satisfaction", value: "99%" },
];

const TESTIMONIALS = [
  {
    name: "Rajesh Kumar",
    role: "Property Developer",
    content: "Shaikh Engineering transformed our vision into a structural masterpiece. Their attention to detail in the planning phase saved us millions in potential waste.",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=2070&auto=format&fit=crop",
  },
  {
    name: "Anita Desai",
    role: "Project Manager",
    content: "The 3D elevation they provided was so realistic! It made deciding on the final look of our home so much easier. Professional and reliable services.",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=2070&auto=format&fit=crop",
  },
  {
    name: "Suresh Mehta",
    role: "Contractor",
    content: "As a contractor, I appreciate blueprints that are technically sound. Shaikh Aquib's structural designs are top-notch and easy to execute on field.",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=2070&auto=format&fit=crop",
  }
];

const PROCESS = [
  {
    title: "Phase 1: Consultation",
    description: "We discuss your vision, requirements, and budget to establish a clear project roadmap.",
    icon: Search
  },
  {
    title: "Phase 2: Design & Planning",
    description: "Our architects create detailed 2D plans and 3D visualizations for your approval.",
    icon: Lightbulb
  },
  {
    title: "Phase 3: Engineering",
    description: "Precise structural calculations and technical drafting focused on safety and longevity.",
    icon: PencilRuler
  },
  {
    title: "Phase 4: Construction",
    description: "Expert execution with quality materials and professional craftsmanship until handover.",
    icon: Construction
  }
];

function MainSite() {
  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: 'Building Planning',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitSuccess(false);
    setFormError('');

    // Quick structural checks
    if (!formState.email.trim().includes('@') || !formState.email.trim().includes('.')) {
      setFormError('Please enter a valid email address (e.g. name@example.com).');
      setIsSubmitting(false);
      return;
    }

    if (formState.fullName.trim().length === 0) {
      setFormError('Please enter your full name.');
      setIsSubmitting(false);
      return;
    }

    if (formState.message.trim().length === 0) {
      setFormError('Please write a message.');
      setIsSubmitting(false);
      return;
    }

    try {
      await addDoc(collection(db, 'inquiries'), {
        ...formState,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setSubmitSuccess(true);
      setFormState({ fullName: '', email: '', phone: '', subject: 'Building Planning', message: '' });
    } catch (error: any) {
      setFormError('There was an error sending your message. Please verify your connection or try again later.');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-brand-gold selection:text-white">
      {/* WhatsApp Button */}
      <a 
        href="https://wa.me/917385493964" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-8 right-8 z-[60] flex h-16 w-16 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl transition-transform hover:scale-110 active:scale-95"
      >
        <MessageCircle className="h-8 w-8 fill-current" />
        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold">1</span>
      </a>

      {/* Navbar */}
      <nav className="fixed top-0 z-50 w-full border-b border-white/5 bg-brand-navy/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-brand-gold text-brand-navy shadow-lg shadow-brand-gold/20">
              <Building2 className="h-7 w-7" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-2xl font-black tracking-tighter text-white uppercase sm:text-3xl">SHAIKH</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-brand-gold">Engineering</span>
            </div>
          </div>
          
          <div className="hidden items-center gap-8 md:flex">
            <a href="#home" className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80 hover:text-white transition-colors">Home</a>
            <a href="#services" className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80 hover:text-white transition-colors">Services</a>
            <a href="#projects" className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80 hover:text-white transition-colors">Projects</a>
            <a href="#about" className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80 hover:text-white transition-colors">About</a>
            <a href="#contact" className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80 hover:text-white transition-colors">Contact</a>
            <a href="#contact" className="rounded bg-brand-gold px-6 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white transition-all hover:bg-amber-600 shadow-lg shadow-brand-gold/20">
              Get a Quote
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header id="home" className="relative flex min-h-screen items-center bg-brand-navy pt-20">
        <div className="absolute inset-0 z-0 flex justify-end overflow-hidden">
          <div className="w-full lg:w-3/5 h-full relative">
            <img 
              src="https://images.unsplash.com/photo-1581094288338-2314dddb7bc3?q=80&w=2070&auto=format&fit=crop" 
              alt="Professional Civil Engineer" 
              className="h-full w-full object-cover grayscale-[0.2] brightness-75"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/60 to-transparent lg:block hidden" />
            <div className="absolute inset-0 bg-brand-navy/40 lg:hidden block" />
          </div>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-20">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="mb-8 flex items-center gap-4">
                <div className="h-px w-12 bg-brand-gold" />
                <h3 className="text-[10px] font-bold uppercase tracking-[0.4em] text-brand-gold">Architecture & Engineering</h3>
              </div>
              <h1 className="mb-8 text-6xl font-extrabold leading-[1.05] tracking-tight text-white md:text-8xl">
                <span className="drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">SHAIKH</span> <br /> 
                <span className="text-brand-gold italic">AQUIB</span> <br /> 
                <span className="text-4xl md:text-5xl font-light tracking-widest opacity-80">CIVIL ENGINEERING</span>
              </h1>
              <p className="mb-12 text-lg leading-relaxed text-slate-300 max-w-xl font-light">
                Providing expert structural design, architectural planning, and end-to-end construction services. Excellence led by professional engineering expertise.
              </p>
              
              <div className="flex flex-wrap gap-5">
                <a href="#services" className="group flex items-center gap-2 rounded-sm bg-brand-gold px-10 py-5 text-xs font-bold uppercase tracking-widest text-white transition-all hover:bg-amber-600 shadow-xl shadow-brand-gold/20">
                  Explore Expertise
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
                <a href="#contact" className="rounded-sm border border-white/20 bg-white/5 px-10 py-5 text-xs font-bold uppercase tracking-widest text-white backdrop-blur-sm transition-all hover:bg-white hover:text-brand-navy">
                  Consultation
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </header>

      {/* Services Section */}
      <section id="services" className="bg-white py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-20 text-center">
            <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-brand-gold">What We Do</h3>
            <h2 className="text-4xl font-extrabold tracking-tight text-brand-navy md:text-5xl uppercase">Our Services</h2>
            <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-brand-navy" />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[SERVICES[0], SERVICES[1], SERVICES[2], SERVICES[4]].map((service, idx) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group relative rounded-lg border border-slate-100 bg-slate-50/50 p-10 transition-all hover:bg-white hover:shadow-2xl hover:shadow-slate-200"
              >
                <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-lg bg-brand-navy text-white shadow-lg transition-transform group-hover:scale-110">
                  <service.icon className="h-7 w-7" />
                </div>
                <h4 className="mb-4 text-xl font-bold text-brand-navy leading-tight">{service.title}</h4>
                <p className="mb-8 text-xs leading-relaxed text-slate-500">
                  {service.description}
                </p>
                <a href="#contact" className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-brand-navy transition-all group-hover:text-brand-gold">
                  Learn More <ArrowRight className="h-3 w-3" />
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* Process Section */}
      <section className="bg-brand-navy py-32 text-white">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-20 text-center md:text-left">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-brand-gold">Our Execution</h3>
            <h2 className="text-4xl font-extrabold tracking-tight text-white md:text-5xl">How We Work</h2>
          </div>

          <div className="grid gap-12 md:grid-cols-4">
            {PROCESS.map((step, i) => (
              <div key={i} className="relative group">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-brand-gold backdrop-blur-md group-hover:bg-brand-gold group-hover:text-white transition-all">
                  <step.icon className="h-8 w-8" />
                </div>
                <h4 className="mb-3 text-lg font-bold">{step.title}</h4>
                <p className="text-sm leading-relaxed text-slate-400">{step.description}</p>
                {i < 3 && (
                  <div className="absolute top-8 left-full hidden w-full border-t border-dashed border-white/10 md:block lg:translate-x-4" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="about" className="bg-slate-50 py-32 overflow-hidden">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <h3 className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-brand-gold">Why Choose Us</h3>
              <h2 className="text-4xl font-extrabold tracking-tight text-brand-navy md:text-6xl leading-[1.1]">Engineering Excellence <br /> You Can Trust</h2>
              <p className="mt-8 text-lg text-slate-500 leading-relaxed max-w-lg">
                With a commitment to quality, safety and innovation, we deliver projects that stand the test of time.
              </p>

              <div className="mt-12 space-y-6">
                {[
                  "Experienced & Professional Team",
                  "Quality Assurance",
                  "On-Time Project Delivery",
                  "Client-Centric Approach",
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-gold text-white">
                      <ShieldCheck className="h-3 w-3" theme="filled" />
                    </div>
                    <span className="text-sm font-bold text-brand-navy uppercase tracking-widest">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <img 
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2070&auto=format&fit=crop" 
                alt="Modern Architecture" 
                className="relative z-10 rounded-lg shadow-2xl skew-y-1"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-brand-navy py-12 text-white border-y border-white/5">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
            {STATS.map((stat, i) => (
              <div key={i} className="border-r border-white/5 last:border-0">
                <div className="mb-1 text-2xl font-black text-brand-gold">{stat.value}</div>
                <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/30">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Projects Gallery */}
      <section id="projects" className="py-32 bg-white">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-brand-gold uppercase">Our Projects</h3>
          <h2 className="text-4xl font-extrabold tracking-tight text-brand-navy md:text-5xl uppercase">Featured Projects</h2>
          <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-brand-navy" />

          <div className="mt-20 grid gap-12 sm:grid-cols-2 lg:grid-cols-4 text-left">
            {PROJECTS.map((project, idx) => (
              <motion.div
                key={project.title}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group"
              >
                <div className="relative overflow-hidden rounded-lg mb-8 shadow-xl aspect-square bg-slate-100">
                  <img 
                    src={project.image} 
                    alt={project.title} 
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h4 className="text-xl font-bold text-brand-navy">{project.title}</h4>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-2">{project.category}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* Testimonials Section */}
      <section className="bg-slate-50 py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-20 text-center">
             <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-brand-gold">Client Reviews</h3>
             <h2 className="text-4xl font-extrabold tracking-tight text-brand-navy md:text-5xl">Success Stories</h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
             {TESTIMONIALS.map((t, i) => (
               <div key={i} className="relative rounded-3xl bg-white p-10 shadow-xl border border-slate-100">
                  <Quote className="absolute top-8 right-8 h-12 w-12 text-slate-100" />
                  <div className="flex gap-1 mb-6">
                     {[...Array(5)].map((_, i) => <Trophy key={i} className="h-3 w-3 text-brand-gold fill-current" />)}
                  </div>
                  <p className="mb-8 text-sm leading-relaxed text-slate-600 italic">"{t.content}"</p>
                  <div className="flex items-center gap-4">
                     <img src={t.image} alt={t.name} className="h-12 w-12 rounded-full object-cover shadow-lg" referrerPolicy="no-referrer" />
                     <div>
                        <h5 className="text-sm font-bold text-brand-navy">{t.name}</h5>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{t.role}</p>
                     </div>
                  </div>
               </div>
             ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="relative overflow-hidden rounded-lg bg-brand-navy px-8 py-16 text-center md:px-20 md:text-left flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="relative z-10 flex gap-6 items-center">
               <div className="p-4 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-md">
                 <Building2 className="h-10 w-10 text-brand-gold" />
               </div>
               <div>
                  <h2 className="text-3xl font-extrabold text-white md:text-4xl">Ready to Build Something Great?</h2>
                  <p className="mt-2 text-white/50 text-sm">Let's discuss your project and bring your vision to life.</p>
               </div>
            </div>
            <a href="#contact" className="relative z-10 rounded bg-brand-gold px-12 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-white transition-all hover:bg-amber-600 active:scale-95 shadow-xl shadow-brand-gold/20 flex items-center gap-3">
              Get Started
            </a>
          </div>
        </div>
      </section>


      {/* Contact Section */}
      <section id="contact" className="py-32 bg-slate-50">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid lg:grid-cols-2 gap-20">
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-brand-gold">Contact Us</h3>
              <h2 className="mb-8 text-4xl font-extrabold tracking-tight text-brand-navy md:text-5xl">Get in touch for professional consultation</h2>
              
              <div className="space-y-10">
                <div className="flex gap-6">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white shadow-xl text-brand-gold">
                    <Phone className="h-6 w-6" />
                  </div>
                  <div>
                    <h5 className="mb-1 font-bold text-brand-navy">Contact Numbers</h5>
                    <p className="text-slate-500 text-sm font-medium">+91 73854 93964</p>
                    <p className="text-slate-500 text-sm font-medium">+91 99224 47503</p>
                  </div>
                </div>

                <div className="flex gap-6">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white shadow-xl text-brand-gold">
                    <Mail className="h-6 w-6" />
                  </div>
                  <div>
                    <h5 className="mb-1 font-bold text-brand-navy">Email Address</h5>
                    <p className="text-slate-500 text-sm font-medium">er.shaikh89@gmail.com</p>
                  </div>
                </div>

                <div className="flex gap-6">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white shadow-xl text-brand-gold">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <h5 className="mb-1 font-bold text-brand-navy">Office Location</h5>
                    <p className="text-slate-500 text-sm font-medium">Mumbai, Maharashtra, India</p>
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleFormSubmit} className="relative rounded-3xl bg-white p-10 shadow-2xl border border-slate-100">
              {submitSuccess && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-8 flex items-center gap-4 rounded-2xl bg-emerald-50 p-6 text-emerald-700 border border-emerald-100 shadow-sm"
                >
                  <CheckCircle2 className="h-8 w-8 shrink-0" />
                  <div>
                    <h5 className="font-bold text-sm">Message Sent Successfully!</h5>
                    <p className="text-[11px] font-medium opacity-80">Our engineering team will review your inquiry and contact you shortly.</p>
                  </div>
                </motion.div>
              )}

              {formError && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-8 flex items-center gap-4 rounded-2xl bg-red-50 p-6 text-red-700 border border-red-100 shadow-sm"
                >
                  <AlertCircle className="h-8 w-8 shrink-0 text-red-500" />
                  <div>
                    <h5 className="font-bold text-sm">Action Required</h5>
                    <p className="text-[11px] font-medium opacity-80">{formError}</p>
                  </div>
                </motion.div>
              )}

              <div className="mb-8 grid gap-6 md:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Full Name</label>
                  <input 
                    type="text" 
                    required
                    value={formState.fullName}
                    onChange={(e) => setFormState({...formState, fullName: e.target.value})}
                    className="w-full rounded-xl border border-slate-100 bg-slate-50 px-4 py-4 text-sm focus:border-brand-gold focus:outline-none transition-all" 
                    placeholder="John Doe" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Email Address</label>
                  <input 
                    type="email" 
                    required
                    value={formState.email}
                    onChange={(e) => setFormState({...formState, email: e.target.value})}
                    className="w-full rounded-xl border border-slate-100 bg-slate-50 px-4 py-4 text-sm focus:border-brand-gold focus:outline-none transition-all" 
                    placeholder="john@example.com" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Phone Number</label>
                  <input 
                    type="tel" 
                    required
                    value={formState.phone}
                    onChange={(e) => setFormState({...formState, phone: e.target.value})}
                    className="w-full rounded-xl border border-slate-100 bg-slate-50 px-4 py-4 text-sm focus:border-brand-gold focus:outline-none transition-all" 
                    placeholder="+91 00000 00000" 
                  />
                </div>
              </div>
              <div className="mb-8 space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Subject</label>
                <select 
                  value={formState.subject}
                  onChange={(e) => setFormState({...formState, subject: e.target.value})}
                  className="w-full rounded-xl border border-slate-100 bg-slate-50 px-4 py-4 text-sm focus:border-brand-gold focus:outline-none transition-all"
                >
                  <option>Building Planning</option>
                  <option>Structural Design</option>
                  <option>Construction Services</option>
                  <option>Other Inquiry</option>
                </select>
              </div>
              <div className="mb-10 space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Message</label>
                <textarea 
                  rows={4} 
                  required
                  value={formState.message}
                  onChange={(e) => setFormState({...formState, message: e.target.value})}
                  className="w-full rounded-xl border border-slate-100 bg-slate-50 px-4 py-4 text-sm focus:border-brand-gold focus:outline-none transition-all" 
                  placeholder="How can we help you?"
                ></textarea>
              </div>
              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-brand-navy py-5 text-sm font-bold text-white transition-all hover:bg-slate-800 shadow-xl shadow-brand-navy/10 group flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    Send Message <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-32 border-t border-slate-100">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-16 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-10">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-sm bg-brand-navy text-brand-gold shadow-xl border border-white/5">
                  <Building2 className="h-8 w-8" />
                </div>
                <div className="flex flex-col leading-none">
                  <span className="text-3xl font-black tracking-tighter text-brand-navy uppercase">SHAIKH</span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.4em] text-brand-gold">Engineering</span>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-500 max-w-xs">
                Driven by structural precision and architectural innovation. Shaikh Engineering delivers high-end civil engineering solutions for the modern world.
              </p>
              <div className="flex gap-4">
                 {[Facebook, Instagram, Linkedin].map((Icon, i) => (
                   <a key={i} href="#" className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-brand-navy hover:bg-brand-gold hover:text-white transition-all">
                     <Icon className="h-5 w-5" />
                   </a>
                 ))}
              </div>
            </div>

            <div className="lg:pl-10">
              <h6 className="mb-10 text-[10px] font-bold uppercase tracking-[0.3em] text-brand-navy">Quick Links</h6>
              <ul className="space-y-5 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                <li><a href="#home" className="hover:text-brand-gold transition-colors">Home</a></li>
                <li><a href="#about" className="hover:text-brand-gold transition-colors">About Us</a></li>
                <li><a href="#services" className="hover:text-brand-gold transition-colors">Services</a></li>
                <li><a href="#projects" className="hover:text-brand-gold transition-colors">Projects</a></li>
                <li><a href="#contact" className="hover:text-brand-gold transition-colors">Contact</a></li>
              </ul>
            </div>

            <div>
              <h6 className="mb-10 text-[10px] font-bold uppercase tracking-[0.3em] text-brand-navy">Our Services</h6>
              <ul className="space-y-5 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                <li>Building Planning</li>
                <li>Structural Design</li>
                <li>3D Elevation</li>
                <li>Estimation</li>
              </ul>
            </div>

            <div>
              <h6 className="mb-10 text-[10px] font-bold uppercase tracking-[0.3em] text-brand-navy">Contact Info</h6>
              <ul className="space-y-8 text-sm text-slate-500">
                <li className="flex items-start gap-4">
                  <Phone className="h-5 w-5 text-brand-gold shrink-0" />
                  <span className="font-medium">+91 73854 93964 <br /> +91 99224 47503</span>
                </li>
                <li className="flex items-start gap-4">
                  <Mail className="h-5 w-5 text-brand-gold shrink-0" />
                  <span className="font-medium">er.shaikh89@gmail.com</span>
                </li>
                <li className="flex items-start gap-4">
                  <MapPin className="h-5 w-5 text-brand-gold shrink-0" />
                  <span className="font-medium">Mumbai, Maharashtra, India</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-32 pt-10 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-300">© 2024 Shaikh Engineering & Construction. All rights reserved.</p>
            <Link to="/admin/login" className="text-[10px] font-bold uppercase tracking-widest text-slate-200 hover:text-brand-gold transition-colors">Admin Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainSite />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
