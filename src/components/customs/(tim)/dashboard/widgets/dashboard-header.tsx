interface DashboardHeaderProps {
    userName?: string
}

export function DashboardHeader({
    userName = "Alex",
}: DashboardHeaderProps) {
    return (
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
                <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[#0A0A0A]">
                    Halo, {userName}
                </h1>
                <p className="mt-1 font-sans text-xs text-[#404040] sm:text-sm">
                    Ringkasan belajar Anda.
                </p>
            </div>

        </div>
    )
}