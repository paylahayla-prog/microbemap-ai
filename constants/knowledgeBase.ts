
import { KnowledgeBase } from '../types';

export const KNOWLEDGE_BASE: KnowledgeBase = {
    initial: {
        question: "Hello. I am MicrobeMap AI. Let's begin the diagnostic process.<br><br>What is the Gram stain result and morphology?",
        replies: ["Gram-positive cocci in clusters", "Gram-positive cocci in chains/pairs", "Gram-negative bacilli / coccobacilli", "Gram-negative cocci (typically diplococci)", "Gram-positive bacilli"],
        next: (answer) => {
            if (answer.includes('gram-positive cocci')) return 'ask_catalase';
            if (answer.includes('gram-negative bacilli / coccobacilli')) return 'ask_oxidase';
            if (answer.includes('gram-negative cocci')) return 'ask_oxidase_gndc';
            if (answer.includes('gram-positive bacilli')) return 'ask_catalase_gpb';
            return 'unknown_path';
        }
    },
    // Gram-Positive Cocci
    ask_catalase: {
        question: "What is the result of the Catalase test?",
        replies: ["Positive", "Negative"],
        next: (answer) => {
            if (answer === 'positive') return 'ask_coagulase';
            if (answer === 'negative') return 'ask_hemolysis';
            return 'unknown_path';
        }
    },
    ask_coagulase: { question: "What is the Coagulase test result?", replies: ["Positive", "Negative"], next: (answer) => (answer === 'positive' ? 'ask_staph_aurex' : 'report_staph_coag_neg') },
    ask_staph_aurex: { question: "What is the latex agglutination result?", replies: ["Positive", "Negative"], next: (answer) => (answer === 'positive' ? 'report_staph_aureus' : 'report_staph_aureus_latex_neg') },
    ask_hemolysis: { 
        question: "What is the hemolysis pattern on Blood Agar?", 
        replies: ["Beta-hemolytic", "Alpha-hemolytic", "Gamma-hemolytic (none)", "Indeterminate / Unclear"], 
        next: (answer) => {
            if (answer.includes('beta-hemolytic')) return 'ask_camp_test';
            if (answer.includes('alpha-hemolytic')) return 'ask_optochin';
            if (answer.includes('gamma-hemolytic')) return 'ask_bile_esculin';
            if (answer.includes('indeterminate')) return 'ask_pyr_or_nacl';
            return 'unknown_path';
        } 
    },
    ask_camp_test: { question: "What is the CAMP test result?", replies: ["Positive", "Negative"], next: (answer) => (answer === 'positive' ? 'report_strep_agalactiae' : 'report_strep_pyogenes') },
    ask_optochin: { question: "What is the Optochin susceptibility?", replies: ["Susceptible", "Resistant"], next: (answer) => (answer === 'susceptible' ? 'report_strep_pneumoniae' : 'report_strep_viridans') },
    ask_bile_esculin: { question: "What is the Bile Esculin test result?", replies: ["Positive", "Negative"], next: (answer) => (answer === 'positive' ? 'report_enterococcus' : 'report_strep_non_entero') },
    ask_pyr_or_nacl: {
        question: "Since hemolysis is unclear, a key biochemical test is needed. What is the result of the PYR test or growth in 6.5% NaCl broth?",
        replies: ["Positive", "Negative"],
        next: (answer) => (answer === 'positive' ? 'report_enterococcus' : 'report_strep_non_entero')
    },
    
    // Gram-Positive Bacilli
    ask_catalase_gpb: { question: "What is the Catalase test result for the Gram-positive bacillus?", replies: ["Positive", "Negative"], next: (answer) => (answer === 'positive' ? 'ask_spores' : 'unknown_path_gpb') },
    ask_spores: { question: "Are spores observed?", replies: ["Spores observed", "No spores observed"], next: (answer) => (answer.includes('spores observed') ? 'report_bacillus' : 'ask_motility_hemolysis_listeria') },
    ask_motility_hemolysis_listeria: {
        question: "The absence of spores points towards *Listeria* or *Corynebacterium*. What is the motility at 22°C and hemolysis pattern on Blood Agar?",
        replies: ["Tumbling motility, Beta-hemolytic", "Non-motile, Non-hemolytic"],
        next: (answer) => (answer.includes('motility') ? 'report_listeria' : 'report_corynebacterium')
    },
    
    // Gram-Negative Bacilli / Coccobacilli
    ask_oxidase: { question: "What is the Oxidase test result?", replies: ["Positive", "Negative"], next: (answer) => (answer === 'negative' ? 'ask_hektoen' : 'ask_motility_for_oxidase_pos_gnb') },
    ask_motility_for_oxidase_pos_gnb: {
        question: "An Oxidase-positive result points towards several genera. What is the motility result?",
        replies: ["Motile", "Non-motile"],
        next: (answer) => (answer === 'motile' ? 'ask_of_test_motile' : 'report_moraxella')
    },
    ask_of_test_motile: {
        question: "Motile organisms like *Pseudomonas* and *Vibrio* are differentiated by their metabolism. What is the Oxidation/Fermentation (O/F) test result?",
        replies: ["Oxidizer (O)", "Fermenter (F)"],
        next: (answer) => (answer.includes('oxidizer') ? 'report_pseudomonas' : 'report_vibrio')
    },
    ask_hektoen: { question: "What is the colony appearance on Hektoen Enteric (HE) Agar?", replies: ["Yellow / salmon-pink colonies", "Blue-green colonies (no black centers)", "Blue-green colonies with black centers"], next: () => 'ask_tsi_gnb' },
    ask_tsi_gnb: {
        question: "What are the results on TSI medium (slant/butt/gas/H2S)? Example: 'K/A H2S+'",
        replies: ["A/A, Gas+, H2S-", "K/A, H2S+", "K/A, H2S-", "K/K (non-fermenter)"],
        next: (answer, history) => {
            const hektoenAnswer = history.find(item => item.question.includes('Hektoen'))?.answer || '';
            if (hektoenAnswer) {
                const hektoenIsLF = hektoenAnswer.toLowerCase().includes('yellow');
                const tsiIsLF = answer.toLowerCase().includes('a/a');
                if (hektoenIsLF !== tsiIsLF) return 'contradiction_hektoen_tsi';
            }
            if (answer.includes('a/a')) return 'ask_indole';
            if (answer.includes('k/a') && answer.includes('h2s+')) return 'ask_citrate_h2s';
            if (answer.includes('k/a') && !answer.includes('h2s')) return 'ask_citrate_no_h2s';
            if (answer.includes('k/k')) return 'report_acinetobacter';
            return 'unknown_path';
        }
    },
    contradiction_hektoen_tsi: {
        isWarning: true,
        question: "<b>Biochemical Contradiction Detected</b><br><br>The Hektoen result suggests one type of lactose reaction, while the TSI result suggests another. Please clarify how to proceed:",
        replies: ["Trust Hektoen (Lactose Fermenter)", "Trust TSI (Non-Lactose Fermenter)", "Restart Diagnosis"],
        next: (answer, history) => {
             if (answer.includes('hektoen')) return 'ask_indole';
             if (answer.includes('tsi')) {
                 const lastTSI = history[history.length-1].answer.toLowerCase();
                 if (lastTSI.includes('h2s+')) return 'ask_citrate_h2s';
                 return 'ask_citrate_no_h2s';
             }
             if (answer.includes('restart')) return 'initial';
             return 'unknown_path';
        }
    },
    ask_indole: { question: "What is the Indole test result?", replies: ["Positive", "Negative"], next: (answer) => (answer === 'positive' ? 'ask_rm_vp_ecoli' : 'ask_motility_vp_klebsiella') },
    ask_rm_vp_ecoli: { question: "What are the Methyl Red (RM) and Voges-Proskauer (VP) results?", replies: ["RM+, VP-", "RM-, VP+"], next: (answer) => (answer.includes('rm+, vp-') ? 'report_ecoli' : 'report_klebsiella_oxytoca') },
    ask_citrate_h2s: { question: "What is the Citrate utilization result?", replies: ["Positive", "Negative"], next: (answer) => (answer === 'positive' ? 'report_salmonella' : 'ask_urease_proteus') },
    ask_citrate_no_h2s: { question: "What is the Citrate utilization result?", replies: ["Positive", "Negative"], next: (answer) => (answer === 'negative' ? 'report_shigella' : 'ask_urease_for_cit_pos_nlf') },
    ask_urease_for_cit_pos_nlf: {
        question: "This K/A, Citrate-positive profile suggests several genera. What is the Urease test result?",
        replies: ["Positive", "Negative"],
        next: (answer) => (answer === 'positive' ? 'report_morganella_providencia' : 'report_citrobacter')
    },
    ask_urease_proteus: {
        question: "This profile (K/A, H2S+, Citrate-neg) points towards *Proteus* or *Salmonella*. What is the Urease test result?",
        replies: ["Positive (Rapid)", "Negative"],
        next: (answer) => (answer.includes('positive') ? 'report_proteus' : 'report_salmonella_cit_neg')
    },
    ask_motility_vp_klebsiella: {
        question: "This profile suggests the Klebsiella-Enterobacter-Serratia group. To differentiate, what are the Motility and VP test results?",
        replies: ["Non-motile, VP+", "Motile, VP+", "Motile, VP-"],
        next: (answer) => {
            if(answer.includes('non-motile')) return 'report_klebsiella';
            if(answer.includes('motile, vp+')) return 'report_enterobacter';
            if(answer.includes('motile, vp-')) return 'report_serratia';
            return 'unknown_path';
        }
    },

    // Gram-Negative Cocci (Diplococci)
    ask_oxidase_gndc: {
        question: "For Gram-negative cocci, the primary differentiation involves *Neisseria*. What is the Oxidase test result?",
        replies: ["Positive", "Negative"],
        next: (answer) => (answer === 'positive' ? 'ask_glucose_fermentation_neisseria' : 'unknown_path_gndc_neg')
    },
    ask_glucose_fermentation_neisseria: {
        question: "An Oxidase-positive result points to the *Neisseria* genus, or *Moraxella*. What is the result of the glucose fermentation test?",
        replies: ["Glucose fermented", "Glucose not fermented"],
        next: (answer) => (answer.includes('fermented') ? 'ask_maltose_fermentation_neisseria' : 'report_moraxella')
    },
    ask_maltose_fermentation_neisseria: {
        question: "Glucose fermentation is characteristic of *Neisseria*. What is the maltose fermentation result?",
        replies: ["Maltose fermented", "Maltose not fermented"],
        next: (answer) => (answer.includes('fermented') ? 'report_neisseria_meningitidis' : 'report_neisseria_gonorrhoeae')
    },
    
    // --- End States ---
    unknown_path: { question: "The diagnostic pathway is ambiguous with these results. Please verify your tests and use the reset button to start a new session." },
    unknown_path_gpb: { question: "The pathway for Catalase-negative Gram-positive bacilli is complex and requires more specialized tests. Please use the reset button to start a new session." },
    unknown_path_gndc_neg: { question: "An Oxidase-negative Gram-negative coccus is an unusual finding. Please verify the Gram stain and Oxidase test, and restart the session if needed." },

    // --- Final Reports ---
    report_staph_aureus: { isReport: true, id: 'Staphylococcus aureus', confirmation: "Confirm with a commercial biochemical panel." },
    report_staph_aureus_latex_neg: { isReport: true, id: 'Possible Staphylococcus aureus', confirmation: "The positive Coagulase is significant, but the negative latex test is atypical. Confirm with a commercial panel." },
    report_staph_coag_neg: { isReport: true, id: 'Coagulase-Negative Staphylococcus', confirmation: "Speciation requires a commercial panel." },
    report_strep_agalactiae: { isReport: true, id: 'Streptococcus agalactiae (Group B)', confirmation: "Confirm with latex agglutination for Group B antigen." },
    report_strep_pyogenes: { isReport: true, id: 'Streptococcus pyogenes (Group A)', confirmation: "Confirm with latex agglutination for Group A antigen or the PYR test." },
    report_strep_pneumoniae: { isReport: true, id: 'Streptococcus pneumoniae', confirmation: "Confirm with the Bile Solubility test (positive)." },
    report_strep_viridans: { isReport: true, id: 'Viridans Group Streptococcus', confirmation: "Speciation requires a commercial panel." },
    report_strep_non_entero: { isReport: true, id: 'Streptococcus species (non-Enterococcus)', confirmation: "This may be *Streptococcus bovis* group (Group D) or other non-hemolytic streptococci. Speciation requires a commercial panel." },
    report_enterococcus: { isReport: true, id: 'Enterococcus species', confirmation: "Confirm with growth in 6.5% NaCl broth or the PYR test." },
    report_ecoli: { isReport: true, id: 'Escherichia coli', confirmation: "Confirm with a commercial panel (e.g., API 20E)." },
    report_klebsiella_oxytoca: { isReport: true, id: 'Klebsiella oxytoca', confirmation: "This profile (Indole+, RM-, VP+) is characteristic. Confirm with a commercial panel." },
    report_klebsiella: { isReport: true, id: 'Klebsiella pneumoniae', confirmation: "Confirm with a commercial panel." },
    report_enterobacter: { isReport: true, id: 'Enterobacter cloacae complex', confirmation: "Confirm with a commercial panel." },
    report_serratia: { isReport: true, id: 'Serratia marcescens', confirmation: "Confirm with the DNase test or a commercial panel." },
    report_salmonella: { isReport: true, id: 'Salmonella species', confirmation: "Confirm with serotyping or a commercial panel." },
    report_salmonella_cit_neg: { isReport: true, id: 'Possible Salmonella species', confirmation: "This profile (K/A, H2S+, Citrate-neg, Urease-neg) is suggestive of *Salmonella*. Confirm with serotyping." },
    report_shigella: { isReport: true, id: 'Shigella species', confirmation: "Confirm with serotyping or a commercial panel." },
    report_proteus: { isReport: true, id: 'Proteus species', confirmation: "Confirm with a commercial panel." },
    report_citrobacter: { isReport: true, id: 'Citrobacter species', confirmation: "Confirm with a commercial panel."},
    report_morganella_providencia: { isReport: true, id: 'Morganella/Providencia group', confirmation: "Confirm with a commercial panel."},
    report_pseudomonas: { isReport: true, id: 'Pseudomonas aeruginosa', confirmation: "Confirm with growth at 42°C, pigment production, or a non-fermenter panel." },
    report_vibrio: { isReport: true, id: 'Vibrio species', confirmation: "Confirm with the string test, TCBS agar growth, or a commercial panel." },
    report_bacillus: { isReport: true, id: 'Bacillus species', confirmation: "Speciation requires a commercial panel." },
    report_listeria: { isReport: true, id: 'Listeria monocytogenes', confirmation: "Confirm with a CAMP test (block-type hemolysis) or a commercial panel." },
    report_corynebacterium: { isReport: true, id: 'Corynebacterium species (diphtheroids)', confirmation: "Confirm with a panel (e.g., API Coryne). If C. diphtheriae is suspected, the Elek test for toxin production is required." },
    report_acinetobacter: { isReport: true, id: 'Acinetobacter baumannii complex', confirmation: "Confirm with a commercial non-fermenter panel." },
    report_moraxella: { isReport: true, id: 'Moraxella catarrhalis', confirmation: "Confirm with a butyrate esterase test (positive)." },
    report_neisseria_meningitidis: { isReport: true, id: 'Neisseria meningitidis', confirmation: "Confirm with a commercial panel and/or serotyping." },
    report_neisseria_gonorrhoeae: { isReport: true, id: 'Neisseria gonorrhoeae', confirmation: "Confirm with a commercial panel. Nucleic acid amplification tests (NAAT) are standard for direct clinical specimens." },
};
