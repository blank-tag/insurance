import { useState } from "react";
import { Phone, X, CheckCircle2, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

interface CallModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
  userIds?: string[];
  mode: "single" | "mass";
}

const CallModal = ({ isOpen, onClose, userId, userIds, mode }: CallModalProps) => {
  const [callStatus, setCallStatus] = useState<"idle" | "calling" | "success" | "failed">("idle");
  const [notes, setNotes] = useState("");
  const [outcome, setOutcome] = useState("");

  const handleStartCall = () => {
    setCallStatus("calling");
    // Simulate call process
    setTimeout(() => {
      setCallStatus("success");
    }, 3000);
  };

  const handleCallEnd = () => {
    // Save call results
    console.log("Call ended with outcome:", outcome, "Notes:", notes);
    onClose();
    setCallStatus("idle");
    setNotes("");
    setOutcome("");
  };

  const getStatusBadge = () => {
    switch (callStatus) {
      case "calling":
        return <Badge variant="secondary" className="gap-1"><Clock className="h-3 w-3" />Calling...</Badge>;
      case "success":
        return <Badge variant="default" className="bg-success text-success-foreground gap-1"><CheckCircle2 className="h-3 w-3" />Connected</Badge>;
      case "failed":
        return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" />Failed</Badge>;
      default:
        return <Badge variant="outline">Ready</Badge>;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            {mode === "single" ? "Call User" : `Mass Call (${userIds?.length || 0} users)`}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Card className="bg-muted/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">
                    {mode === "single" ? "John Smith" : `${userIds?.length || 0} Selected Users`}
                  </p>
                  {mode === "single" && (
                    <p className="text-sm text-muted-foreground">+1 (555) 123-4567</p>
                  )}
                </div>
                {getStatusBadge()}
              </div>
            </CardContent>
          </Card>

          {callStatus === "idle" && (
            <Button 
              onClick={handleStartCall} 
              className="w-full bg-success text-success-foreground hover:bg-success/90"
            >
              <Phone className="h-4 w-4 mr-2" />
              Start Call
            </Button>
          )}

          {callStatus === "calling" && (
            <div className="text-center py-8">
              <div className="animate-pulse">
                <Phone className="h-12 w-12 mx-auto mb-4 text-primary" />
                <p className="text-muted-foreground">Connecting call...</p>
              </div>
            </div>
          )}

          {callStatus === "success" && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-success" />
                <p className="text-success font-medium">Call Connected</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Call Outcome</label>
                <select 
                  value={outcome} 
                  onChange={(e) => setOutcome(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background"
                >
                  <option value="">Select outcome...</option>
                  <option value="payment_made">Payment Made</option>
                  <option value="promise_to_pay">Promise to Pay</option>
                  <option value="dispute">Dispute</option>
                  <option value="no_answer">No Answer</option>
                  <option value="wrong_number">Wrong Number</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Notes</label>
                <Textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add call notes..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={handleCallEnd} 
                  className="flex-1 bg-primary text-primary-foreground"
                  disabled={!outcome}
                >
                  Save & Close
                </Button>
                <Button variant="outline" onClick={onClose}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CallModal;