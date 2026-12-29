import { useEffect, useState } from "react";
import { FieldError } from "@/components/ui/field";
import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from "@/components/ui/combobox";
import { p } from "node_modules/cn/dist/compiler2";

type IdentifierOption = { 
    id: number; 
    number: string; 
    expiry_date: string | null 
};

type IdentifierSearchResponse = {
    lots: {
        id: number;
        lot_number: string;
        expiry_date: string | null;
    }[];
    serials: {
        id: number;
        serial_number: string;
        lot_number: string;
    }[];
};

type Props = {
    searchUrl: string;
    type: "lot" | "serial";
    value: string;
    id: string;
    onChange: (number: string, expiry: string | null) => void;
};


export default function EntryCombobox({
    searchUrl,
    type,
    value,
    id,
    onChange,
}: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const [options, setOptions] = useState<IdentifierOption[]>([]);
    const [selectedOption, setSelectedOption] = useState<IdentifierOption | null>(null);

    useEffect(() => {
        if (!open) return;

        const controller = new AbortController();
        setIsLoading(true);
        setOptions([]);

        const timer = setTimeout(async () => {
            try {
                const url = new URL(searchUrl, window.location.origin);
                url.searchParams.set(type, value);

                const response = await fetch(url, {
                    headers: { Accept: "application/json" },
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error("Identifier search failed.");
                }
                const payload: IdentifierSearchResponse = await response.json();
                if (controller.signal.aborted) return;

                const identifierOptions = type === "lot"
                    ? payload.lots.map((lot) => ({
                        id: lot.id,
                        number: lot.lot_number,
                        expiry_date: lot.expiry_date,
                    }))
                    : payload.serials.map((serial) => ({
                        id: serial.id,
                        number: serial.serial_number,
                        expiry_date: null,
                    }));

                setOptions(identifierOptions);
                setErrorMessage("");
            } catch {
                if (!controller.signal.aborted) {
                    setErrorMessage(
                        "Unable to load identifiers. Reopen to try again.",
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        }, 250);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [isOpen, searchUrl, type, value]);


    // Matching Helpers
    const matchingSelection = selectedOption?.number === value
        ? selectedOption
        : null;

    const isSelectionMissing = matchingSelection !== null
        && !options.some((option) => option.id === matchingSelection.id);

    const availableOptions = isSelectionMissing
        ? [matchingSelection, ...options]
        : options;

    const items = value.trim()
        ? [
            ...availableOptions.filter((option) => option.id !== -1),
            {
                id: -1,
                number: value.trim(),
                expiry_date: null,
            },
        ]
        : availableOptions;

    return (
        <>
            <Combobox
                items={items}
                value={matchingSelection}
                inputValue={value}
                open={isOpen}
                onOpenChange={setIsOpen}
                filter={null}
                itemToStringLabel={(option) => option.number}
                isItemEqualToValue={(item, selected) =>
                    item.id === selected.id && item.number === selected.number
                }
                onInputValueChange={(number, details) => {
                    if (!["input-change", "clear-press"].includes(details.reason)) {
                        return;
                    }

                    setSelectedOption(number
                        ? {
                            id: -1,
                            number,
                            expiry_date: null,
                        }
                        : null,
                    );
                    onChange(number, null);
                }}
                onValueChange={(option) => {
                    if (!option) {
                        return;
                    }

                    setSelectedOption(option);
                    onChange(option.number, option.expiry_date);
                    setIsOpen(false);
                }}
            >
                <ComboboxInput
                    id={id}
                    maxLength={60}
                    placeholder={`Search or enter ${type} number...`}
                    className="w-full bg-background"
                />

                <ComboboxContent>
                    <ComboboxEmpty>
                        {isLoading
                            ? "Searching..."
                            : "Enter a new number or search existing identifiers."}
                    </ComboboxEmpty>

                    <ComboboxList>
                        {(option) => (
                            <ComboboxItem key={option.id} value={option}>
                                <div className="flex flex-col">
                                    <span>
                                        {option.id === -1
                                            ? `(New) ${option.number}`
                                            : option.number}
                                    </span>

                                    {option.id !== -1 && (
                                        <span className="text-xs text-muted-foreground">
                                            {
                                                type === 'lot'
                                                    ? option.expiry_date
                                                        ? 'Expiry required'
                                                        : 'No expiration'
                                                    : option.location || 'Unassigned'
                                            }
                                        </span>
                                    )}
                                </div>
                            </ComboboxItem>
                        )}
                    </ComboboxList>
                </ComboboxContent>
            </Combobox>

            <FieldError>{errorMessage}</FieldError>
        </>
    );
}