import React from "react";

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      num: "01",
      title: "Post it",
      desc: "Describe what was lost or found. Add a photo and the place on a map.",
    },
    {
      num: "02",
      title: "We compare",
      desc: "New listings are checked against opposite ones by category, distance, date and wording.",
    },
    {
      num: "03",
      title: "Prove it",
      desc: "The finder asks a question only the owner can answer. Contact details open after approval.",
    },
  ];

  return (
    <section id="how-it-works" className="py-16 md:py-20 bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight mb-8">
          How it works
        </h2>

        {/* Divider Line */}
        <div className="border-t border-[#E5E0D8] pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-16">
            {steps.map((step) => (
              <div key={step.num} className="space-y-3">
                <span className="block text-xs font-mono text-[#C83C23] font-semibold tracking-wider">
                  {step.num}
                </span>
                <h3 className="text-xl font-bold text-neutral-900">
                  {step.title}
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed max-w-sm">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

export default HowItWorks;
