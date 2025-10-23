"use client"

import { motion } from "framer-motion"
import { ReactNode } from "react"

interface RevealAnimationProps {
  children: ReactNode
  index?: number
  className?: string
}

const RevealAnimation = ({ children, index = 0, className }: RevealAnimationProps) => {
  // Calculate stagger delay, capped at 1s for better UX
  const staggerDelay = Math.min(index * 0.1, 1)
  
  return (
    <motion.div
      className={className}
      initial={{ 
        opacity: 0, 
        y: 20 
      }}
      whileInView={{ 
        opacity: 1, 
        y: 0 
      }}
      transition={{
        duration: 0.5,
        ease: "easeOut",
        delay: staggerDelay
      }}
      viewport={{ 
        once: true, 
        amount: 0.2 
      }}
    >
      {children}
    </motion.div>
  )
}

export default RevealAnimation
