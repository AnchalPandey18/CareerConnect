import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";

const LOCATIONS = ["Delhi NCR", "Bangalore", "Hyderabad", "Pune", "Mumbai"];
const JOB_TYPES = ["Full Time", "Part Time", "Remote", "Internship"];
const SALARY_RANGES = [
    { label: "0 - 15 LPA", min: "0", max: "15" },
    { label: "15 - 25 LPA", min: "15", max: "25" },
    { label: "25+ LPA", min: "25", max: "" },
];

const FilterCard = ({ filters, onFilterChange, onClear }) => {
    const hasActiveFilters = Boolean(
        filters.keyword ||
            filters.location ||
            filters.jobType ||
            filters.minSalary !== "" ||
            filters.maxSalary !== ""
    );

    const selectedSalaryLabel =
        SALARY_RANGES.find(
            (r) => r.min === String(filters.minSalary) && r.max === String(filters.maxSalary)
        )?.label || "";

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full bg-white dark:bg-card p-5 rounded-2xl border border-slate-200 dark:border-teal-900/30 shadow-sm sticky top-24"
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                    </div>
                    <h1 className="font-bold text-sm text-foreground">Filter Jobs</h1>
                </div>
                {hasActiveFilters && (
                    <button
                        onClick={onClear}
                        className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 transition-colors"
                    >
                        <X className="w-3 h-3" />
                        Clear
                    </button>
                )}
            </div>

            <div className="mb-4">
                <Input
                    type="text"
                    placeholder="Search title, skill, company..."
                    value={filters.keyword}
                    onChange={(e) => onFilterChange({ keyword: e.target.value })}
                    className="h-9 text-xs bg-gray-50 dark:bg-teal-950/30 border-gray-200 dark:border-teal-900/50 rounded-xl"
                />
            </div>

            <hr className="border-slate-200 dark:border-teal-900/30 mb-4" />

            <div className="mb-5">
                <h2 className="font-semibold text-xs text-teal-700 dark:text-teal-400 uppercase tracking-widest mb-2.5">
                    Location
                </h2>
                <RadioGroup
                    value={filters.location}
                    onValueChange={(val) => onFilterChange({ location: val })}
                >
                    {LOCATIONS.map((loc) => (
                        <div key={loc} className="flex items-center space-x-2.5 my-1.5">
                            <RadioGroupItem value={loc} id={`loc-${loc}`} />
                            <Label htmlFor={`loc-${loc}`} className="text-xs cursor-pointer">
                                {loc}
                            </Label>
                        </div>
                    ))}
                </RadioGroup>
            </div>

            <div className="mb-5">
                <h2 className="font-semibold text-xs text-teal-700 dark:text-teal-400 uppercase tracking-widest mb-2.5">
                    Job Type
                </h2>
                <RadioGroup
                    value={filters.jobType}
                    onValueChange={(val) => onFilterChange({ jobType: val })}
                >
                    {JOB_TYPES.map((type) => (
                        <div key={type} className="flex items-center space-x-2.5 my-1.5">
                            <RadioGroupItem value={type} id={`type-${type}`} />
                            <Label htmlFor={`type-${type}`} className="text-xs cursor-pointer">
                                {type}
                            </Label>
                        </div>
                    ))}
                </RadioGroup>
            </div>

            <div>
                <h2 className="font-semibold text-xs text-teal-700 dark:text-teal-400 uppercase tracking-widest mb-2.5">
                    Salary (LPA)
                </h2>
                <RadioGroup
                    value={selectedSalaryLabel}
                    onValueChange={(label) => {
                        const found = SALARY_RANGES.find((r) => r.label === label);
                        if (found) {
                            onFilterChange({ minSalary: found.min, maxSalary: found.max });
                        }
                    }}
                >
                    {SALARY_RANGES.map((range) => (
                        <div key={range.label} className="flex items-center space-x-2.5 my-1.5">
                            <RadioGroupItem value={range.label} id={`sal-${range.label}`} />
                            <Label htmlFor={`sal-${range.label}`} className="text-xs cursor-pointer">
                                {range.label}
                            </Label>
                        </div>
                    ))}
                </RadioGroup>
            </div>
        </motion.div>
    );
};

export default FilterCard;
