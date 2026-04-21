"use client";

import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Play, Image as ImageIcon, Award } from "lucide-react";

export default function Portfolio() {
  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: "easeOut" }
  };

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-zinc-800">

      {/* HERO SECTION */}
      <section className="relative h-screen flex flex-col justify-center items-center text-center px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-zinc-950 -z-10"></div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="space-y-6 max-w-4xl"
        >
          <h1 className="text-5xl md:text-8xl font-serif tracking-tight uppercase">
            Beni <span className="text-zinc-500">Misenti</span>
          </h1>
          <p className="text-xl md:text-2xl font-light tracking-wide text-zinc-400">
            Actor • Vocalist • Performer
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm tracking-widest uppercase text-zinc-500 pt-4">
            <span>Old Saybrook, CT</span>
            <span>•</span>
            <span>Height: 5'2"</span>
            <span>•</span>
            <span>Weight: 120 lbs</span>
          </div>
        </motion.div>
      </section>

      {/* RECENT ACCOLADES BANNER */}
      <motion.section
        initial="initial"
        whileInView="animate"
        viewport={{ once: true }}
        variants={fadeIn}
        className="w-full bg-zinc-900 border-y border-zinc-800 py-12 px-6"
      >
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Award className="w-10 h-10 text-zinc-300" />
            <div>
              <h3 className="text-lg font-serif tracking-wider uppercase">Stephen Sondheim Awards</h3>
              <p className="text-zinc-400 text-sm">Best Actor Nominee • Performing May 2026</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl font-light italic text-zinc-300">"Billy Flynn" in Chicago</p>
          </div>
        </div>
      </motion.section>

      {/* THEATRE EXPERIENCE */}
      <section className="py-24 px-6 max-w-5xl mx-auto">
        <motion.div
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="space-y-16"
        >
          <motion.h2 variants={fadeIn} className="text-3xl md:text-4xl font-serif uppercase tracking-widest border-b border-zinc-800 pb-4">
            Selected Roles
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Junior Year */}
            <motion.div variants={fadeIn} className="md:col-span-12 group">
              <div className="flex flex-col md:flex-row justify-between items-baseline mb-2">
                <h3 className="text-2xl font-light">Chicago</h3>
                <span className="text-zinc-500 font-mono text-sm">Junior Year</span>
              </div>
              <p className="text-xl text-zinc-300 mb-1">Billy Flynn <span className="text-zinc-600 text-sm ml-2">(Sondheim Nominee)</span></p>
              <p className="text-zinc-500 text-sm">Old Saybrook High School</p>
            </motion.div>

            <motion.div variants={fadeIn} className="md:col-span-12 group">
              <div className="flex flex-col md:flex-row justify-between items-baseline mb-2">
                <h3 className="text-2xl font-light">Little Women</h3>
                <span className="text-zinc-500 font-mono text-sm">Junior Year</span>
              </div>
              <p className="text-xl text-zinc-300 mb-1">Laurie</p>
              <p className="text-zinc-500 text-sm">Old Saybrook High School</p>
            </motion.div>

            {/* Sophomore Year */}
            <motion.div variants={fadeIn} className="md:col-span-12 group pt-8 border-t border-zinc-900">
              <div className="flex flex-col md:flex-row justify-between items-baseline mb-2">
                <h3 className="text-2xl font-light">12 Angry Jurors</h3>
                <span className="text-zinc-500 font-mono text-sm">Sophomore Year</span>
              </div>
              <p className="text-xl text-zinc-300 mb-1">Juror #5 <span className="text-zinc-600 text-sm ml-2">(Supporting)</span></p>
            </motion.div>

            <motion.div variants={fadeIn} className="md:col-span-12 group">
              <div className="flex flex-col md:flex-row justify-between items-baseline mb-2">
                <h3 className="text-2xl font-light">Mean Girls</h3>
                <span className="text-zinc-500 font-mono text-sm">Sophomore Year</span>
              </div>
              <p className="text-xl text-zinc-300 mb-1">Mathlete</p>
            </motion.div>

            {/* Freshman Year */}
            <motion.div variants={fadeIn} className="md:col-span-12 group pt-8 border-t border-zinc-900">
              <div className="flex flex-col md:flex-row justify-between items-baseline mb-2">
                <h3 className="text-2xl font-light">Pride and Prejudice</h3>
                <span className="text-zinc-500 font-mono text-sm">Freshman Year</span>
              </div>
              <p className="text-xl text-zinc-300 mb-1">Ensemble</p>
            </motion.div>

            <motion.div variants={fadeIn} className="md:col-span-12 group">
              <div className="flex flex-col md:flex-row justify-between items-baseline mb-2">
                <h3 className="text-2xl font-light">The Little Mermaid</h3>
                <span className="text-zinc-500 font-mono text-sm">Freshman Year</span>
              </div>
              <p className="text-xl text-zinc-300 mb-1">Crew</p>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* VOCAL PERFORMANCE */}
      <section className="py-24 px-6 bg-zinc-900/50">
        <motion.div
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="max-w-5xl mx-auto space-y-12"
        >
          <motion.h2 variants={fadeIn} className="text-3xl md:text-4xl font-serif uppercase tracking-widest border-b border-zinc-800 pb-4">
            Vocal Ensembles
          </motion.h2>
          <motion.div variants={fadeIn} className="grid grid-cols-1 md:grid-cols-2 gap-8 text-zinc-300 font-light text-lg">
            <ul className="space-y-4 list-disc list-inside marker:text-zinc-700">
              <li>Chamber Choir</li>
              <li>Basso Choir</li>
              <li>Select / Auditioned Choirs</li>
              <li>Combined & Male Ensembles</li>
            </ul>
          </motion.div>
        </motion.div>
      </section>

      {/* MEDIA GALLERY (PLACEHOLDERS) */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <motion.div
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="space-y-12"
        >
          <motion.h2 variants={fadeIn} className="text-3xl md:text-4xl font-serif uppercase tracking-widest text-center mb-16">
            Media & Reels
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Replace the div contents with <img src="..." /> or <video src="..." /> */}
            <motion.div variants={fadeIn} className="aspect-[4/5] bg-zinc-900 border border-zinc-800 rounded-sm flex flex-col items-center justify-center text-zinc-600 hover:border-zinc-500 transition-colors cursor-pointer group">
              <ImageIcon className="w-8 h-8 mb-4 group-hover:scale-110 transition-transform" />
              <span className="text-sm uppercase tracking-widest">Headshot 1</span>
            </motion.div>

            <motion.div variants={fadeIn} className="aspect-[4/5] bg-zinc-900 border border-zinc-800 rounded-sm flex flex-col items-center justify-center text-zinc-600 hover:border-zinc-500 transition-colors cursor-pointer group">
              <ImageIcon className="w-8 h-8 mb-4 group-hover:scale-110 transition-transform" />
              <span className="text-sm uppercase tracking-widest">Performance Still</span>
            </motion.div>

            <motion.div variants={fadeIn} className="aspect-[4/5] bg-zinc-900 border border-zinc-800 rounded-sm flex flex-col items-center justify-center text-zinc-600 hover:border-zinc-500 transition-colors cursor-pointer group lg:col-span-1 md:col-span-2">
              <Play className="w-8 h-8 mb-4 group-hover:scale-110 transition-transform" />
              <span className="text-sm uppercase tracking-widest">Vocal Reel</span>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* CONTACT SECTION */}
      <footer className="py-24 px-6 border-t border-zinc-900 text-center">
        <motion.div
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="max-w-2xl mx-auto space-y-12"
        >
          <motion.h2 variants={fadeIn} className="text-3xl md:text-4xl font-serif tracking-widest">
            CONNECT
          </motion.h2>

          <motion.div variants={fadeIn} className="flex flex-col md:flex-row justify-center gap-8 md:gap-16 text-zinc-400">
            <a href="mailto:benimisenti07@gmail.com" className="flex items-center justify-center gap-3 hover:text-zinc-50 transition-colors">
              <Mail className="w-5 h-5" />
              <span className="font-light tracking-wide">benimisenti07@gmail.com</span>
            </a>
            <a href="tel:8605108692" className="flex items-center justify-center gap-3 hover:text-zinc-50 transition-colors">
              <Phone className="w-5 h-5" />
              <span className="font-light tracking-wide">(860) 510-8692</span>
            </a>
          </motion.div>
        </motion.div>
      </footer>
    </div>
  );
}