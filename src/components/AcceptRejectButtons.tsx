import * as React from "react";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Soft outline variants: colored text + subtle border and tint.
 * We use a neutral base variant then rely on .btn-accept / .btn-reject classes.
 */
type ButtonLikeProps = React.ComponentProps<typeof Button> & {
    label?: string;
};

export function AcceptButton({ className, label = "Accept", children, ...props }: ButtonLikeProps) {
    return (
        <Button
            type="button"
            variant="outline"
            {...props}
            className={cn("btn-accept", className)}
        >
            <Check className="h-4 w-4 mr-1" aria-hidden="true" />
            {children ?? label}
        </Button>
    );
}

export function RejectButton({ className, label = "Reject", children, ...props }: ButtonLikeProps) {
    return (
        <Button
            type="button"
            variant="outline"
            {...props}
            className={cn("btn-reject", className)}
        >
            <X className="h-4 w-4 mr-1" aria-hidden="true" />
            {children ?? label}
        </Button>
    );
}
