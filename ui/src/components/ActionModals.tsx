import React, { useState, ChangeEvent, FormEvent } from "react";
import useRentRollStore from "../store/rentRollStore";
import {
    ModalWrapper,
    ModalHeader,
    FormInput,
    FormSelect,
    FormActions,
    ErrorAlert,
} from "./ActionModalComponents";
import { RentRollSnapshot } from "../types";

interface FormData {
    unitNumber?: string;
    residentName?: string;
    moveInDate?: string;
    monthlyRent?: string;
    moveOutDate?: string;
    newRent?: string;
    increaseType?: string;
    percentageIncrease?: string;
    newUnitNumber?: string;
    transferDate?: string;
    currentRent?: string;
    scope?: string;
    effectiveDate?: string;
}

function ActionModals() {
    const {
        modals,
        closeModal,
        selectedUnit,
        rentRollSnapshots,
        selectedProperty,
        selectedDate,
        moveIn,
        moveOut,
        adjustRent,
        transfer,
        addUnit,
        loading,
        dates,
        properties
    } = useRentRollStore();

    const [formData, setFormData] = useState<FormData>({});
    const [error, setError] = useState<string | null>(null);

    // Derive current view for dropdowns/validations
    const currentSnapshots = React.useMemo(() => {
        let data = rentRollSnapshots;
        if (selectedDate) data = data.filter(s => s.date === selectedDate);
        if (selectedProperty) data = data.filter(s => s.property_id === selectedProperty);
        return data;
    }, [rentRollSnapshots, selectedDate, selectedProperty]);

    const selectedPropertyName = React.useMemo(() => {
        const prop = properties.find(p => p.property_id === selectedProperty);
        return prop ? prop.property_name : "";
    }, [properties, selectedProperty]);

    // Set default date to selectedDate when modal opens or component mounts
    React.useEffect(() => {
        if (selectedDate && !formData.moveInDate) {
            setFormData(prev => ({
                ...prev,
                moveInDate: selectedDate,
                moveOutDate: selectedDate,
                transferDate: selectedDate,
                effectiveDate: selectedDate
            }));
        }
    }, [selectedDate, formData.moveInDate]);

    // Auto-fill next unit number when Add Unit modal opens
    React.useEffect(() => {
        if (modals.addUnit && selectedProperty && !formData.unitNumber) {
            // Filter distinct unit numbers for the current property
            const existingUnits = new Set(
                rentRollSnapshots
                    .filter(s => s.property_id === selectedProperty)
                    .map(s => s.unit_number)
            );

            // Heuristic: Find max number in "Prefix-Number" or just "Number" format
            let maxNum = 0;
            let prefix = "";
            let foundPattern = false;

            existingUnits.forEach(unit => {
                const match = unit.match(/^(.*?)(\d+)$/);
                if (match) {
                    foundPattern = true;
                    const p = match[1];
                    const n = parseInt(match[2], 10);
                    if (n > maxNum) {
                        maxNum = n;
                        prefix = p;
                    }
                }
            });

            if (foundPattern) {
                // Simple increment.
                const nextNum = maxNum + 1;
                // Basic padding preservation if needed? Let's assume standard formatting.
                setFormData(prev => ({ ...prev, unitNumber: `${prefix}${nextNum}` }));
            }
        }
    }, [modals.addUnit, selectedProperty, rentRollSnapshots]);

    const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const resetForm = () => {
        setFormData({});
        setError(null);
    };

    const getVacantUnits = (): RentRollSnapshot[] => {
        return currentSnapshots.filter((u) => !u.resident_id);
    };

    const getOccupiedUnits = (): RentRollSnapshot[] => {
        return currentSnapshots.filter((u) => u.resident_id);
    };


    const handleMoveIn = async (e?: FormEvent) => {
        if (e) e.preventDefault();
        setError(null);

        try {
            const { residentName, moveInDate, monthlyRent, unitNumber } = formData;

            const distinctUnitNumber = selectedUnit?.unit_number || unitNumber;

            if (!distinctUnitNumber) {
                throw new Error("Please select a unit");
            }

            if (!residentName || !moveInDate || !monthlyRent) {
                throw new Error("Please fill in all fields");
            }

            const nextResidentId =
                Math.max(...(rentRollSnapshots.length > 0 ? rentRollSnapshots.map((r) => Number(r.resident_id || 0)) : [0])) + 1;

            if (selectedProperty === null) throw new Error("No property selected");

            await moveIn({
                date: moveInDate,
                propertyId: selectedProperty,
                unitNumber: distinctUnitNumber,
                residentId: nextResidentId,
                residentName,
                monthlyRent: parseInt(monthlyRent),
            });

            resetForm();
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleMoveOut = async (e?: FormEvent) => {
        if (e) e.preventDefault();
        setError(null);

        try {
            const { moveOutDate, unitNumber } = formData;
            const distinctUnitNumber = selectedUnit?.unit_number || unitNumber;

            if (!distinctUnitNumber) {
                throw new Error("Please select a unit");
            }

            if (!moveOutDate) {
                throw new Error("Please select a move-out date");
            }

            if (selectedProperty === null) throw new Error("No property selected");

            await moveOut({
                date: moveOutDate,
                propertyId: selectedProperty,
                unitNumber: distinctUnitNumber,
            });

            resetForm();
        } catch (err: any) {
            setError(err.message);
        }
    };



    const handleRentIncrease = async (e?: FormEvent) => {
        if (e) e.preventDefault();
        setError(null);

        try {
            const { scope, increaseType } = formData;
            const applyToAll = scope === "all";

            const distinctUnitNumber = selectedUnit?.unit_number || formData.unitNumber;

            if (!applyToAll && !distinctUnitNumber) {
                throw new Error("Please select a unit");
            }

            let monthlyRent: number | undefined;
            let percentageAdjustment: number | undefined;

            if (increaseType === "percentage") {
                if (!formData.percentageIncrease) throw new Error("Please enter a percentage");
                percentageAdjustment = parseFloat(formData.percentageIncrease);
            } else {
                if (!formData.newRent) throw new Error("Please enter new rent amount");
                monthlyRent = parseInt(formData.newRent);
            }

            if (selectedProperty === null) throw new Error("No property selected");

            // Allow user override of date, default to selectedDate
            const effectiveDate = formData.effectiveDate || selectedDate;
            if (!effectiveDate) throw new Error("No effective date selected");

            await adjustRent({
                date: effectiveDate,
                propertyId: selectedProperty,
                unitNumber: distinctUnitNumber || "",
                monthlyRent,
                percentageAdjustment,
                applyToAll
            });

            resetForm();
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleTransfer = async (e?: FormEvent) => {
        if (e) e.preventDefault();
        setError(null);

        try {
            const { newUnitNumber, transferDate, unitNumber } = formData;
            const distinctUnitNumber = selectedUnit?.unit_number || unitNumber;

            if (!distinctUnitNumber) {
                throw new Error("Please select a valid source unit");
            }

            if (!newUnitNumber || !transferDate) {
                throw new Error("Please select new unit and transfer date");
            }

            // If unit selected via dropdown, we need resident info
            // Monthly rent is handled by store logic now

            if (!selectedUnit?.unit_number) {
                // Nothing needed here for local variables anymore
            }

            if (selectedProperty === null) throw new Error("No property selected");

            // Execute as transfer action combined with move-out from old, move-in to new
            // The store handles this atomically now
            await transfer({
                date: transferDate,
                propertyId: selectedProperty,
                unitNumber: distinctUnitNumber,
                newUnitNumber,
            });

            resetForm();
        } catch (err: any) {
            setError(err.message);
        }
    };
    const handleAddUnit = async (e?: FormEvent) => {
        if (e) e.preventDefault();
        setError(null);

        try {
            const { unitNumber, moveInDate } = formData;

            if (!unitNumber || !moveInDate) {
                throw new Error("Please fill in all fields");
            }

            // Check if unit number already exists in current data (global check for property)
            const exists = rentRollSnapshots.some(u =>
                u.property_id === selectedProperty &&
                u.unit_number === unitNumber
            );

            if (exists) {
                throw new Error("Unit already exists in this property");
            }

            if (selectedProperty === null) throw new Error("No property selected");

            await addUnit({
                date: moveInDate,
                propertyId: selectedProperty,
                unitNumber,
            });

            resetForm();
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <>
            {/* Move In Modal */}
            <ModalWrapper
                isOpen={modals.moveIn}
                onClose={() => {
                    closeModal("moveIn");
                    resetForm();
                }}
            >
                <ModalHeader
                    title="Move In Resident"
                    subtitle={selectedPropertyName}
                    onClose={() => {
                        closeModal("moveIn");
                        resetForm();
                    }}
                />

                <ErrorAlert message={error} />

                <form onSubmit={handleMoveIn} className="px-6 py-4 space-y-5">
                    {selectedUnit?.unit_number ? (
                        <FormInput
                            label="Unit Number"
                            value={selectedUnit.unit_number || ""}
                            disabled
                            name="unitNumber"
                        />
                    ) : (
                        <FormSelect
                            label="Select Unit *"
                            name="unitNumber"
                            value={formData.unitNumber || ""}
                            onChange={handleInputChange}
                            required
                            options={
                                <>
                                    <option value="">Select a vacant unit</option>
                                    {getVacantUnits().map((unit) => (
                                        <option key={unit.unit_number} value={unit.unit_number}>
                                            {unit.unit_number} (Rent: ${unit.monthly_rent})
                                        </option>
                                    ))}
                                </>
                            }
                        />
                    )}

                    <FormInput
                        label="Resident Name *"
                        placeholder="Enter resident name"
                        value={formData.residentName || ""}
                        onChange={handleInputChange}
                        required
                        name="residentName"
                    />

                    <FormInput
                        label="Monthly Rent *"
                        type="number"
                        placeholder="Enter monthly rent"
                        value={formData.monthlyRent || ""}
                        onChange={handleInputChange}
                        min="0"
                        step="100"
                        required
                        name="monthlyRent"
                    />

                    <FormInput
                        label="Move In Date *"
                        name="moveInDate"
                        type="date"
                        value={formData.moveInDate || selectedDate || ""}
                        onChange={handleInputChange}
                        required
                        min={dates[0]}
                        max={dates[dates.length - 1]}
                    />

                    <FormActions
                        onCancel={() => {
                            closeModal("moveIn");
                            resetForm();
                        }}
                        onSubmit={handleMoveIn}
                        submitLabel="Move In"
                        submitVariant="success"
                        loading={loading}
                    />
                </form>
            </ModalWrapper>

            {/* Move Out Modal */}
            <ModalWrapper
                isOpen={modals.moveOut}
                onClose={() => {
                    closeModal("moveOut");
                    resetForm();
                }}
            >
                <ModalHeader
                    title="Move Out Resident"
                    subtitle={selectedPropertyName}
                    onClose={() => {
                        closeModal("moveOut");
                        resetForm();
                    }}
                />

                <ErrorAlert message={error} />

                <form onSubmit={handleMoveOut} className="px-6 py-4 space-y-5">
                    {selectedUnit?.unit_number ? (
                        <>
                            <FormInput
                                label="Unit Number"
                                value={selectedUnit.unit_number || ""}
                                disabled
                                name="unitNumber"
                            />

                            <FormInput
                                label="Current Resident"
                                value={selectedUnit.resident_name || ""}
                                disabled
                                name="residentName"
                            />
                        </>
                    ) : (
                        <FormSelect
                            label="Select Occupied Unit *"
                            name="unitNumber"
                            value={formData.unitNumber || ""}
                            onChange={handleInputChange}
                            required
                            options={
                                <>
                                    <option value="">Select an occupied unit</option>
                                    {getOccupiedUnits().map((unit) => (
                                        <option key={unit.unit_number} value={unit.unit_number}>
                                            {unit.unit_number} - {unit.resident_name}
                                        </option>
                                    ))}
                                </>
                            }
                        />
                    )}

                    <FormInput
                        label="Move Out Date *"
                        name="moveOutDate"
                        type="date"
                        value={formData.moveOutDate || selectedDate || ""}
                        onChange={handleInputChange}
                        required
                        min={dates[0]}
                        max={dates[dates.length - 1]}
                    />

                    <FormActions
                        onCancel={() => {
                            closeModal("moveOut");
                            resetForm();
                        }}
                        onSubmit={handleMoveOut}
                        submitLabel="Move Out"
                        submitVariant="danger"
                        loading={loading}
                    />
                </form>
            </ModalWrapper>

            {/* Rent Increase Modal */}
            <ModalWrapper
                isOpen={modals.rentIncrease}
                onClose={() => {
                    closeModal("rentIncrease");
                    resetForm();
                }}
            >
                <ModalHeader
                    title="Adjust Rent"
                    subtitle={selectedPropertyName}
                    onClose={() => {
                        closeModal("rentIncrease");
                        resetForm();
                    }}
                />

                <ErrorAlert message={error} />

                <form onSubmit={handleRentIncrease} className="px-6 py-4 space-y-5">

                    <FormSelect
                        label="Adjustment Scope"
                        name="scope"
                        value={formData.scope || "unit"}
                        onChange={handleInputChange}
                        required
                        options={
                            <>
                                <option value="unit">Single Unit</option>
                                <option value="all">All Occupied Units</option>
                            </>
                        }
                    />

                    {formData.scope !== "all" && (
                        selectedUnit?.unit_number ? (
                            <>
                                <FormInput
                                    label="Unit Number"
                                    value={selectedUnit.unit_number || ""}
                                    disabled
                                    name="unitNumber"
                                />

                                <FormInput
                                    label="Current Rent"
                                    value={`$${selectedUnit.monthly_rent?.toLocaleString() || "0"}`}
                                    disabled
                                    name="currentRent"
                                />
                            </>
                        ) : (
                            <FormSelect
                                label="Select Occupied Unit *"
                                name="unitNumber"
                                value={formData.unitNumber || ""}
                                onChange={handleInputChange}
                                required
                                options={
                                    <>
                                        <option value="">Select an occupied unit</option>
                                        {getOccupiedUnits().map((unit) => (
                                            <option key={unit.unit_number} value={unit.unit_number}>
                                                {unit.unit_number} - {unit.resident_name} (${unit.monthly_rent})
                                            </option>
                                        ))}
                                    </>
                                }
                            />
                        )
                    )}

                    <FormInput
                        label="Effective Date *"
                        name="effectiveDate"
                        type="date"
                        value={formData.effectiveDate || selectedDate || ""}
                        onChange={handleInputChange}
                        required
                        min={dates[0]}
                        max={dates[dates.length - 1]}
                    />

                    <FormSelect
                        label="Adjustment Type *"
                        name="increaseType"
                        value={formData.increaseType || "amount"}
                        onChange={handleInputChange}
                        required
                        options={
                            <>
                                <option value="amount">Fixed Amount</option>
                                <option value="percentage">Percentage Adjustment</option>
                            </>
                        }
                    />

                    {formData.increaseType === "percentage" ? (
                        <FormInput
                            label="Adjustment Percentage (%) *"
                            type="number"
                            placeholder="e.g., 5 for 5%, -5 for -5%"
                            value={formData.percentageIncrease || ""}
                            onChange={handleInputChange}
                            step="0.5"
                            required
                            name="percentageIncrease"
                        />
                    ) : (
                        <FormInput
                            label="New Monthly Rent *"
                            type="number"
                            placeholder="Enter new monthly rent"
                            value={formData.newRent || ""}
                            onChange={handleInputChange}
                            min="0"
                            step="100"
                            required
                            name="newRent"
                        />
                    )}

                    <FormActions
                        onCancel={() => {
                            closeModal("rentIncrease");
                            resetForm();
                        }}
                        onSubmit={handleRentIncrease}
                        submitLabel={formData.scope === "all" ? "Update All Rents" : "Update Rent"}
                        submitVariant="primary"
                        loading={loading}
                    />
                </form>
            </ModalWrapper>

            {/* Transfer Modal */}
            <ModalWrapper
                isOpen={modals.transfer}
                onClose={() => {
                    closeModal("transfer");
                    resetForm();
                }}
            >
                <ModalHeader
                    title="Transfer Resident"
                    subtitle={selectedPropertyName}
                    onClose={() => {
                        closeModal("transfer");
                        resetForm();
                    }}
                />

                <ErrorAlert message={error} />

                <form onSubmit={handleTransfer} className="px-6 py-4 space-y-5">
                    {selectedUnit?.unit_number ? (
                        <>
                            <FormInput
                                label="Current Unit"
                                value={selectedUnit.unit_number || ""}
                                disabled
                                name="unitNumber"
                            />

                            <FormInput
                                label="Resident"
                                value={selectedUnit.resident_name || ""}
                                disabled
                                name="residentName"
                            />
                        </>
                    ) : (
                        <FormSelect
                            label="Select Resident to Transfer *"
                            name="unitNumber"
                            value={formData.unitNumber || ""}
                            onChange={handleInputChange}
                            required
                            options={
                                <>
                                    <option value="">Select an occupied unit</option>
                                    {getOccupiedUnits().map((unit) => (
                                        <option key={unit.unit_number} value={unit.unit_number}>
                                            {unit.unit_number} - {unit.resident_name}
                                        </option>
                                    ))}
                                </>
                            }
                        />
                    )}

                    <FormSelect
                        label="Transfer to Unit *"
                        name="newUnitNumber"
                        value={formData.newUnitNumber || ""}
                        onChange={handleInputChange}
                        required
                        options={
                            <>
                                <option value="">Select a vacant unit</option>
                                {getVacantUnits().map((unit) => (
                                    <option key={unit.unit_number} value={unit.unit_number}>
                                        {unit.unit_number} (${unit.monthly_rent})
                                    </option>
                                ))}
                            </>
                        }
                    />

                    {/* Rent is automatically carried over from the source unit's lease */}

                    <FormInput
                        label="Transfer Date *"
                        name="transferDate"
                        type="date"
                        value={formData.transferDate || selectedDate || ""}
                        onChange={handleInputChange}
                        required
                        min={dates[0]}
                        max={dates[dates.length - 1]}
                    />

                    <FormActions
                        onCancel={() => {
                            closeModal("transfer");
                            resetForm();
                        }}
                        onSubmit={handleTransfer}
                        submitLabel="Transfer"
                        submitVariant="primary"
                        loading={loading}
                    />
                </form>
            </ModalWrapper>
            {/* Add Unit Modal */}
            <ModalWrapper
                isOpen={modals.addUnit}
                onClose={() => {
                    closeModal("addUnit");
                    resetForm();
                }}
            >
                <ModalHeader
                    title="Add New Unit"
                    subtitle={selectedPropertyName}
                    onClose={() => {
                        closeModal("addUnit");
                        resetForm();
                    }}
                />

                <ErrorAlert message={error} />

                <form onSubmit={handleAddUnit} className="px-6 py-4 space-y-5">
                    <FormInput
                        label="Date Effective *"
                        name="moveInDate"
                        type="date"
                        value={formData.moveInDate || selectedDate || ""}
                        onChange={handleInputChange}
                        required
                        min={dates[0]}
                        max={dates[dates.length - 1]}
                    />

                    <FormInput
                        label="Unit Number *"
                        placeholder="e.g. 101, 5B"
                        value={formData.unitNumber || ""}
                        onChange={handleInputChange}
                        required
                        name="unitNumber"
                    />



                    <FormActions
                        onCancel={() => {
                            closeModal("addUnit");
                            resetForm();
                        }}
                        onSubmit={handleAddUnit}
                        submitLabel="Add Unit"
                        submitVariant="primary"
                        loading={loading}
                    />
                </form>
            </ModalWrapper>
        </>
    );
}

export default ActionModals;
