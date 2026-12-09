import { Suspense } from "react";
import { Level3Content } from "@/components/customs/(tim)/course/level-3-content";

export default function TeamCourseLevel3Page() {
    return (
        <Suspense fallback={null}>
            <Level3Content />
        </Suspense>
    );
}