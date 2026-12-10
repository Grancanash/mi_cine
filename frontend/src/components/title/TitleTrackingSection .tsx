import Select, { type StylesConfig } from "react-select";
import type { StatusOption } from "../../types/StatusOption";

interface Props {
    allTrackingStatus: StatusOption[];
    valueTrackingStatus: StatusOption | null | undefined;
    selectStyle: StylesConfig<{
        value: string;
        label: string;
    }, false>;
    setValueTrackingStatus: React.Dispatch<React.SetStateAction<StatusOption | null | undefined>>;
    showTrackingEpisode: boolean;
    maxSeasons: number;
    trackingSeason: number | null;
    setTrackingSeason: React.Dispatch<React.SetStateAction<number | null>>;
    trackingEpisode: number | null;
    setTrackingEpisode: React.Dispatch<React.SetStateAction<number | null>>;
    trackingRating: number | null;
    setTrackingRating: React.Dispatch<React.SetStateAction<number | null>>;
    trackingOpinion: string;
    setTrackingOpinion: React.Dispatch<React.SetStateAction<string>>;
    errors: Record<string, string>;
    onClearError: (field: string) => void;
}

function TrackingSection ({
    allTrackingStatus,
    valueTrackingStatus,
    selectStyle,
    setValueTrackingStatus,
    showTrackingEpisode,
    maxSeasons,
    trackingSeason,
    setTrackingSeason,
    trackingEpisode,
    setTrackingEpisode,
    trackingRating,
    setTrackingRating,
    trackingOpinion,
    setTrackingOpinion,
    errors,
    onClearError,
    }: Props) {

    const fieldError = (field: string): string | undefined => {
        if (errors.tracking) return errors.tracking;
        return errors[`tracking.${field}`];
    };

    const errorSelectStyle: StylesConfig<{value: string, label: string}, false> = {
        ...selectStyle,
        control: (baseStyles) => ({
            ...baseStyles,
            borderColor: "#dc2626",
            boxShadow: "0 0 0 1px #dc2626",
        }),
    };

    return (
        <section className="flex flex-col">
            <h2 className="font-semibold text-lg bg-gray-100 px-5 py-2">Tracking</h2>

            {errors.tracking && (
                <p className="text-xs text-red-600 px-4 pt-2">{errors.tracking}</p>
            )}

            <div className="flex flex-col p-4 gap-4">
                <div className="flex gap-x-4">

                    {/* ------------------------------------- ESTADO (PENDIENTE / VIENDO / VISTO) */}
                    <div className="flex flex-col gap-1 w-50">
                        <label className={`font-semibold ${fieldError("status") ? "text-red-600" : ""}`}>Estado</label>
                        <Select
                            inputId="tracking-status"
                            options={allTrackingStatus}
                            value={valueTrackingStatus}
                            isSearchable={false}
                            styles={fieldError("status") ? errorSelectStyle : selectStyle}
                            onChange={(item) => {
                                setValueTrackingStatus(item ?? null);
                                onClearError("tracking.status");
                            }}
                        />
                        {fieldError("status") && <p className="text-xs text-red-600">{fieldError("status")}</p>}
                    </div>
                    
                    {/* ------------------------------------- TEMPORADA ACTUAL */}
                    { showTrackingEpisode &&
                    <div className="flex flex-col gap-1">
                        <label className={`font-semibold ${fieldError("current_season") ? "text-red-600" : ""}`}>Temporada actual</label>
                        <input
                            type="number"
                            className={`input w-20 ${fieldError("current_season") ? "input-error" : ""}`}
                            min={1}
                            max={maxSeasons}
                            value={trackingSeason ? String(trackingSeason) : ''}
                            onChange={(e) => {
                                setTrackingSeason(e.target.value === '' ? null : Number(e.target.value));
                                onClearError("tracking.current_season");
                            }}
                        />
                        {fieldError("current_season") && <p className="text-xs text-red-600">{fieldError("current_season")}</p>}
                    </div>
                    }

                    {/* ------------------------------------- EPISODIO ACTUAL */}
                    { showTrackingEpisode &&
                    <div className="flex flex-col gap-1">
                        <label className={`font-semibold ${fieldError("current_episode") ? "text-red-600" : ""}`}>Episodio actual</label>
                        <input
                            type="number"
                            className={`input w-20 ${fieldError("current_episode") ? "input-error" : ""}`}
                            min={0}
                            value={trackingEpisode ? String(trackingEpisode) : ''}
                            onChange={(e) => {
                                setTrackingEpisode(e.target.value === '' ? null : Number(e.target.value));
                                onClearError("tracking.current_episode");
                            }}
                        />
                        {fieldError("current_episode") && <p className="text-xs text-red-600">{fieldError("current_episode")}</p>}
                    </div>
                    }
                </div>

                {/* ------------------------------------- VALORACIÓN (RATING) */}
                <div className="flex flex-col gap-1">
                    <label className={`font-semibold ${fieldError("rating") ? "text-red-600" : ""}`}>Valoración</label>
                    <div className="flex">
                        <div className="flex w-66 text-orange-300">
                            <div className="flex-1 text-center">0</div>
                            <div className="flex-1 text-center">1</div>
                            <div className="flex-1 text-center">2</div>
                            <div className="flex-1 text-center">3</div>
                            <div className="flex-1 text-center">4</div>
                            <div className="flex-1 text-center">5</div>
                            <div className="flex-1 text-center">6</div>
                            <div className="flex-1 text-center">7</div>
                            <div className="flex-1 text-center">8</div>
                            <div className="flex-1 text-center">9</div>
                            <div className="flex-1 text-center">10</div>
                        </div>
                    </div>
                    <div className="rating w-full">
                        <input type="radio" name="rating-2" className="rating-hidden w-6" value="" checked={trackingRating === null}
                            onChange={() => {
                                setTrackingRating(null);
                                onClearError("tracking.rating");
                            }} />
                        
                        {[1,2,3,4,5,6,7,8,9,10].map((value) => (
                            <input key={value} type="radio" name="rating-2" className="mask mask-star-2 bg-orange-400" aria-label={`${value} star`} value={value} checked={trackingRating === value}
                                onChange={(e) => {
                                    setTrackingRating(Number(e.target.value));
                                    onClearError("tracking.rating");
                                }} />
                        ))}
                    </div>
                    {fieldError("rating") && <p className="text-xs text-red-600">{fieldError("rating")}</p>}
                </div>

                {/* ------------------------------------- OPINIÓN */}
                <div className="flex flex-col gap-1">
                    <label className={`font-semibold ${fieldError("opinion") ? "text-red-600" : ""}`}>Opinión</label>
                    <textarea
                        className={`textarea textarea-bordered w-full min-h-20 ${fieldError("opinion") ? "textarea-error" : ""}`}
                        value={trackingOpinion}
                        onChange={(e) => {
                            setTrackingOpinion(e.target.value);
                            onClearError("tracking.opinion");
                        }}
                    />
                    {fieldError("opinion") && <p className="text-xs text-red-600">{fieldError("opinion")}</p>}
                </div>
            </div>
        </section>
    );
}

export default TrackingSection ;
