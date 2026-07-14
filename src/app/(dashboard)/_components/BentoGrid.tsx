"use client";

import React from "react";
import { motion } from "motion/react";
import { bentoStagger, bentoChild } from "@/lib/motion-variants";

interface BentoGridProps {
  children: React.ReactNode;
}

export default function BentoGrid({ children }: BentoGridProps) {
  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      variants={bentoStagger}
      initial="hidden"
      animate="visible"
    >
      {React.Children.map(children, (child) => (
        <motion.div variants={bentoChild}>{child}</motion.div>
      ))}
    </motion.div>
  );
}
