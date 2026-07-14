"use client";

import React from "react";
import { motion } from "motion/react";
import { bentoStagger, bentoChild } from "@/lib/motion-variants";

interface BentoGridProps {
  children: React.ReactNode;
}

export function BentoGrid({ children }: BentoGridProps) {
  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      variants={bentoStagger}
      initial="hidden"
      animate="visible"
    >
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child;
        const className = (child.props as any).className || "";
        const spanClasses = className.match(/(?:md:|lg:)?col-span-\d/g) || [];
        return (
          <motion.div variants={bentoChild} className={spanClasses.join(" ")}>
            {child}
          </motion.div>
        );
      })}
    </motion.div>
  );
}
