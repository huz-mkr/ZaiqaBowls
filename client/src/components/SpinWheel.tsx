import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Coins, Gift } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

interface SpinWheelProps {
  open: boolean;
  onClose: () => void;
}

const prizes = [
  { label: "10 Tokens", value: "tokens-10", color: "bg-primary" },
  { label: "5% Off", value: "discount-5", color: "bg-gold" },
  { label: "25 Tokens", value: "tokens-25", color: "bg-primary" },
  { label: "10% Off", value: "discount-10", color: "bg-gold" },
  { label: "50 Tokens", value: "tokens-50", color: "bg-primary" },
  { label: "15% Off", value: "discount-15", color: "bg-gold" },
  { label: "5 Tokens", value: "tokens-5", color: "bg-primary" },
  { label: "20% Off", value: "discount-20", color: "bg-gold" },
];

export default function SpinWheel({ open, onClose }: SpinWheelProps) {
  const { toast } = useToast();
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);

  const { data: canSpin } = useQuery({
    queryKey: ["/api/spin/can-spin"],
    enabled: open,
  });

  const spinMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/spin", {});
    },
    onSuccess: (data: any) => {
      const prizeIndex = prizes.findIndex(p => p.value === data.prize);
      const segmentAngle = 360 / prizes.length;
      const targetRotation = 1800 + (prizeIndex * segmentAngle); // 5 full rotations + target
      
      setRotation(targetRotation);
      setSpinning(true);

      setTimeout(() => {
        setSpinning(false);
        setResult(data.prize);
        queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
        queryClient.invalidateQueries({ queryKey: ["/api/spin/can-spin"] });
        
        const prize = prizes.find(p => p.value === data.prize);
        toast({
          title: "🎉 Congratulations!",
          description: `You won ${prize?.label}!`,
        });
      }, 3000);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSpin = () => {
    if (!spinning && canSpin?.canSpin) {
      spinMutation.mutate();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-black/95 border-white/10">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">Daily Spin</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {!canSpin?.canSpin ? (
            <div className="text-center space-y-4" data-testid="display-spin-unavailable">
              <Gift className="w-16 h-16 mx-auto text-muted-foreground" />
              <p className="text-muted-foreground">
                You've already spun today!<br />
                Come back tomorrow for another chance
              </p>
              {canSpin?.nextSpinTime && (
                <p className="text-sm text-muted-foreground">
                  Next spin available in: {canSpin.nextSpinTime}
                </p>
              )}
            </div>
          ) : (
            <>
              <div className="relative w-64 h-64 mx-auto">
                {/* Wheel */}
                <motion.div
                  className="w-full h-full rounded-full border-4 border-white/20 overflow-hidden"
                  style={{ rotate: rotation }}
                  transition={{ duration: 3, ease: [0.17, 0.67, 0.12, 0.99] }}
                  data-testid="wheel-container"
                >
                  {prizes.map((prize, index) => (
                    <div
                      key={index}
                      className={`absolute w-1/2 h-1/2 origin-bottom-right ${prize.color} flex items-center justify-center`}
                      style={{
                        transform: `rotate(${index * (360 / prizes.length)}deg)`,
                        clipPath: 'polygon(0 0, 100% 0, 100% 100%)',
                      }}
                    >
                      <span className="text-xs font-bold text-white transform -rotate-45">
                        {prize.label}
                      </span>
                    </div>
                  ))}
                </motion.div>

                {/* Center Button */}
                <Button
                  onClick={handleSpin}
                  disabled={spinning}
                  className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full animate-pulse-glow"
                  data-testid="button-spin"
                >
                  SPIN
                </Button>

                {/* Pointer */}
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2">
                  <div className="w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-primary"></div>
                </div>
              </div>

              {result && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center space-y-2"
                  data-testid="display-spin-result"
                >
                  <Coins className="w-12 h-12 mx-auto text-gold animate-token-float" />
                  <p className="text-lg font-semibold">
                    You won {prizes.find(p => p.value === result)?.label}!
                  </p>
                </motion.div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
