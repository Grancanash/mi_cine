import Select from "react-select";
import type { StylesConfig } from "react-select";
import type { StatusOption } from "../../types/StatusOption";

interface Props {
    name: string;
    setName: React.Dispatch<React.SetStateAction<string>>;
    originalTitle: string;
    setOriginalTitle: React.Dispatch<React.SetStateAction<string>>;
    year: number | '';
    setYear: React.Dispatch<React.SetStateAction<number | "">>;
    allTypes: {
        value: string;
        label: string;
    }[];
    valueType: StatusOption | null | undefined;
    setValueType: React.Dispatch<React.SetStateAction<StatusOption | null | undefined>>;
    seasons: number | '';
    setSeasons: React.Dispatch<React.SetStateAction<number | "">>;
    description: string;
    setDescription: React.Dispatch<React.SetStateAction<string>>;
    showSeassons: boolean;
    errors: {
        name?: string;
        original_title?: string;
        type?: string;
        year?: string;
        seasons?: string;
    };
    onClearError: (field: string) => void;
}

function BasicDataSection({
    name, setName,
    originalTitle, setOriginalTitle,
    year, setYear,
    allTypes, valueType, setValueType,
    seasons, setSeasons,
    description, setDescription,
    showSeassons,
    errors, onClearError,
}: Props) {

    const selectStyle: StylesConfig<{value: string, label: string}, false> = {
        control: (baseStyles) => ({
            ...baseStyles,
            height: "40px",
            minHeight: "40px",
        }),
        option: (baseStyles, state) => ({
            ...baseStyles,
            backgroundColor: state.isSelected
                ? "var(--color-primary)"
                : baseStyles.backgroundColor,
        })
    };

    const errorSelectStyle: StylesConfig<{value: string, label: string}, false> = {
        ...selectStyle,
        control: (baseStyles) => ({
            ...baseStyles,
            height: "40px",
            minHeight: "40px",
            borderColor: "#dc2626",
            boxShadow: "0 0 0 1px #dc2626",
        }),
    };

    return (
        <section className="flex flex-col">
            <h2 className="font-semibold text-lg bg-gray-100 px-5 py-2 ">Datos básicos</h2>
            <div className="flex flex-col p-4 gap-4">
                <div className="flex flex-col gap-1">
                    {/* ------------------------------------- TÍTULO */}
                    <label className={`font-semibold ${errors.name ? "text-red-600" : ""}`} htmlFor="name">Título *</label>
                    <input
                        id="name"
                        type="text"
                        className={`input input-bordered w-full ${errors.name ? "input-error" : ""}`}
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value);
                            onClearError("name");
                        }}
                        aria-required="true"
                        aria-invalid={errors.name ? true : undefined}
                        aria-describedby={errors.name ? "name-error" : undefined}
                        required
                    />
                    {errors.name && <p id="name-error" className="text-xs text-red-600">{errors.name}</p>}
                </div>
                <div className="flex flex-col gap-1">
                    {/* ------------------------------------- TÍTULO ORIGINAL */}
                    <label className={`font-semibold ${errors.original_title ? "text-red-600" : ""}`} htmlFor="original_title">Título original</label>
                    <textarea
                        id="original_title"
                        rows={2}
                        className={`textarea textarea-bordered w-full min-h-20 ${errors.original_title ? "textarea-error" : ""}`}
                        value={originalTitle}
                        onChange={(e) => {
                            setOriginalTitle(e.target.value);
                            onClearError("original_title");
                        }}
                        aria-invalid={errors.original_title ? true : undefined}
                    />
                    {errors.original_title && <p className="text-xs text-red-600">{errors.original_title}</p>}
                </div>
                <div className="flex flex-col md:flex-row gap-4 md:w-100">

                    {/* ------------------------------------- AÑO */}
                    <div className="flex flex-col flex-1 gap-1">
                        <label className={`font-semibold ${errors.year ? "text-red-600" : ""}`} htmlFor="year">Año</label>
                        <input
                            id="year"
                            type="number"
                            min={0}
                            className={`input input-bordered ${errors.year ? "input-error" : ""}`}
                            value={year}
                            onChange={(e) => {
                                setYear(e.target.value === "" ? "" : Number(e.target.value));
                                onClearError("year");
                            }}
                            aria-invalid={errors.year ? true : undefined}
                        />
                        {errors.year && <p className="text-xs text-red-600">{errors.year}</p>}
                    </div>

                    {/* ------------------------------------- TIPO (PELÍCULA O SERIE) */}
                    <div className="flex flex-col flex-2 gap-1">
                        <label className={`font-semibold ${errors.type ? "text-red-600" : ""}`}>Tipo *</label>
                        <Select
                            inputId="type"
                            options={allTypes}
                            value={valueType}
                            onChange={(item) => {
                                setValueType(item);
                                onClearError("type");
                            }}
                            isSearchable={false}
                            styles={errors.type ? errorSelectStyle : selectStyle}
                            aria-invalid={errors.type ? true : undefined}
                        />
                        {errors.type && <p className="text-xs text-red-600">{errors.type}</p>}
                    </div>

                    {/* ------------------------------------- TEMPORADAS */}
                    { showSeassons && 
                    <div className="flex flex-col flex-1 gap-1">
                        <label className={`font-semibold ${errors.seasons ? "text-red-600" : ""}`} htmlFor="seasons">Temporadas</label>
                        <input
                            id="seasons"
                            type="number"
                            min={1}
                            className={`input input-bordered ${errors.seasons ? "input-error" : ""}`}
                            value={seasons}
                            onChange={(e) => {
                                setSeasons(e.target.value === "" ? "" : Number(e.target.value));
                                onClearError("seasons");
                            }}
                            aria-invalid={errors.seasons ? true : undefined}
                        />
                        {errors.seasons && <p className="text-xs text-red-600">{errors.seasons}</p>}
                    </div>
                    }
                </div>

                <div className="flex flex-col gap-1">
                    <label className="font-semibold" htmlFor="description">Descripción</label>
                    <textarea id="description" className="textarea textarea-bordered w-full min-h-30" value={description} onChange={(e) => setDescription(e.target.value)}/>
                </div>
            </div>
        </section>
    );
}

export default BasicDataSection;
