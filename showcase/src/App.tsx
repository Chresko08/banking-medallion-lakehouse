import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { MedallionFlow } from './components/MedallionFlow';
import { DaySimulator } from './components/DaySimulator';
import { GoldKpiShowcase } from './components/GoldKpiShowcase';
import { BigQueryProofModal } from './components/BigQueryProofModal';
import { TechStackFooter } from './components/TechStackFooter';

export function App() {
  const [proofOpen, setProofOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#060A13] text-slate-100">
      <Navbar onOpenProof={() => setProofOpen(true)} />
      <main>
        <Hero onOpenProof={() => setProofOpen(true)} />
        <MedallionFlow />
        <DaySimulator />
        <GoldKpiShowcase />
      </main>
      <TechStackFooter onOpenProof={() => setProofOpen(true)} />
      <BigQueryProofModal open={proofOpen} onClose={() => setProofOpen(false)} />
    </div>
  );
}

export default App;
