import { motion } from "framer-motion";

interface AriLabLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export default function AriLabLogo({ className = "", size = "md" }: AriLabLogoProps) {
  const sizes = {
    sm: "h-8",
    md: "h-10", 
    lg: "h-12"
  };

  return (
    <motion.div 
      className={`flex items-center space-x-2 ${className}`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6 }}
      data-testid="arilab-logo"
    >
      <motion.div 
        className={`${sizes[size]} aspect-square bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg`}
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 400, damping: 10 }}
      >
        <motion.div
          className="text-white font-bold text-lg"
          initial={{ rotate: -10 }}
          animate={{ rotate: 0 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
        >
          A
        </motion.div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <div className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-orange-500 bg-clip-text text-transparent">
          AriLab
        </div>
        <div className="text-xs text-muted-foreground -mt-1">
          Tech Vision Spain
        </div>
      </motion.div>
    </motion.div>
  );
}