"use client";

import { useState, useEffect } from "react";

export function useProgress() {
    const [learnedProvinces, setLearnedProvinces] = useState<string[]>([]);

    // Load initial progress from localStorage
    useEffect(() => {
        try {
            const stored = localStorage.getItem("geobis_progress");
            if (stored) {
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setLearnedProvinces(JSON.parse(stored));
            }
        } catch (e) {
            console.error("Failed to parse progress from localStorage", e);
        }
    }, []);

    // Update progress in state and localStorage
    const markAsLearned = (provinceId: string) => {
        setLearnedProvinces((prev) => {
            if (prev.includes(provinceId)) return prev;
            const next = [...prev, provinceId];
            localStorage.setItem("geobis_progress", JSON.stringify(next));
            return next;
        });
    };

    const isLearned = (provinceId: string) => learnedProvinces.includes(provinceId);

    return { learnedProvinces, markAsLearned, isLearned };
}
