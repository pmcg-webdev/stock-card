import { useState } from "react";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

type Props = {
    id: string;
    value: string;
    pastYears: number;
    invalid?: boolean;
    onChange: (value: string) => void;
};

export default function TransactionDatePicker({ id, value, pastYears, invalid, onChange }: Props) {
    const [open, setOpen] = useState(false);
    const selected = value ? new Date(value + "T00:00:00") : undefined;
    const year = new Date().getFullYear();

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
                render={
                    <Button
                        id={id}
                        type="button"
                        variant="outline"
                        className="w-full justify-between font-normal"
                        aria-invalid={invalid}
                    >
                        {selected ? format(selected, "MMM dd, yyyy") : "Select date"}
                        <CalendarIcon className="size-4 text-muted-foreground" />
                    </Button>
                }
            />
            <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    mode="single"
                    selected={selected}
                    captionLayout="dropdown"
                    startMonth={new Date(year - pastYears, 0)}
                    endMonth={new Date(year + 20, 11)}
                    onSelect={(date) => {
                        onChange(date ? format(date, "yyyy-MM-dd") : "");
                        setOpen(false);
                    }}
                />
            </PopoverContent>
        </Popover>
    );
}
