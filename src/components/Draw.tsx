import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Supabase insert type
interface DrawEntryInsert {
  user_id: string;
  draw_id: string;
  match_type: "three" | "four" | "five";
  selected_numbers: number[];
  created_at?: string;
}

const DrawPickNumbers = () => {
  const { user } = useAuth();
  const [matchType, setMatchType] = useState<"three" | "four" | "five">("five");
  const [numbers, setNumbers] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Fixed draw ID for the current draw
  const drawId = "current_draw_001";

  // Update number of input fields when matchType changes
  useEffect(() => {
    const count = matchType === "three" ? 3 : matchType === "four" ? 4 : 5;
    setNumbers(Array(count).fill(""));
  }, [matchType]);

  const handleChange = (idx: number, value: string) => {
    const num = value.replace(/\D/g, ""); // only digits
    if (num.length > 2) return;
    const next = [...numbers];
    next[idx] = num;
    setNumbers(next);
  };

  const handleSubmit = async () => {
    if (!user) return;

    const parsed = numbers.map((n) => parseInt(n, 10));

    // Validate numbers
    if (parsed.some((n) => isNaN(n) || n < 1 || n > 50)) {
      toast.error("Please enter valid numbers between 1 and 50");
      return;
    }

    const uniqueNumbers = new Set(parsed);
    if (uniqueNumbers.size !== parsed.length) {
      toast.error("Please choose unique numbers");
      return;
    }

    setSubmitting(true);

    try {
      // Check if user already submitted numbers for this draw
      const { data: existing, error: fetchError } = await supabase
        .from("draw_entries")
        .select("*")
        .eq("user_id", user.id)
        .eq("draw_id", drawId);

      if (fetchError) throw fetchError;

      if (existing && existing.length > 0) {
        toast.error("You already submitted numbers for this draw!");
        setSubmitting(false);
        return;
      }

      const payload: DrawEntryInsert = {
        user_id: user.id,
        draw_id: drawId,
        match_type: matchType,
        selected_numbers: parsed,
      };

      console.log("Payload to insert:", payload);

      const { error } = await supabase.from("draw_entries").insert(payload);

      if (error) throw error;

      toast.success("Numbers picked! Good luck!");
      setNumbers(Array(parsed.length).fill("")); // reset inputs
    } catch (err) {
      console.error("Supabase insert error:", err);
      toast.error("Failed to submit numbers");
    }

    setSubmitting(false);
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="font-heading text-xl font-bold mb-4">Pick Your Numbers</h1>
      <p className="text-muted-foreground mb-4">
        Choose {numbers.length} number{numbers.length > 1 ? "s" : ""} between 1 and 50.
      </p>

      {/* Match type selector */}
      <div className="mb-4">
        <Select
          value={matchType}
          onValueChange={(value) => setMatchType(value as "three" | "four" | "five")}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select match type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="three">Three</SelectItem>
            <SelectItem value="four">Four</SelectItem>
            <SelectItem value="five">Five</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Numbers input */}
      <div className="flex gap-2 mb-6">
        {numbers.map((num, i) => (
          <Input
            key={i}
            type="text"
            value={num}
            onChange={(e) => handleChange(i, e.target.value)}
            className="w-16 text-center"
            placeholder="1-50"
          />
        ))}
      </div>

      <Button onClick={handleSubmit} disabled={submitting} className="w-full">
        {submitting ? "Submitting..." : "Submit Numbers"}
      </Button>
    </div>
  );
};

export default DrawPickNumbers;