import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { View } from "react-native";
import type { FigureData } from "./logic";

const INK = "#0F1B3D";
const SHAPE_ICONS: Record<string, { filled: string; outline: string }> = {
    circle: { filled: "circle", outline: "circle-outline" },
    square: { filled: "square", outline: "square-outline" },
    triangle: { filled: "triangle", outline: "triangle-outline" },
    diamond: { filled: "rhombus", outline: "rhombus-outline" },
    plus: { filled: "plus-thick", outline: "plus" },
};

export function FigureView({ fig, width, height }: { fig: FigureData; width: number; height: number }) {
    if (fig.type === "lines") {
        const gap = height / (fig.count + 1);
        return (
            <View style={{ width, height }}>
                {Array.from({ length: fig.count }, (_, i) => {
                    const top = Math.round(gap * (i + 1));
                    const broken = fig.brokenIndex === i;
                    return broken ? (
                        <React.Fragment key={i}>
                            <View style={{ position: "absolute", top, left: 6, width: width / 2 - 12, height: 2, backgroundColor: INK }} />
                            <View style={{ position: "absolute", top, left: width / 2 + 6, width: width / 2 - 12, height: 2, backgroundColor: INK }} />
                        </React.Fragment>
                    ) : (
                        <View key={i} style={{ position: "absolute", top, left: 6, width: width - 12, height: 2, backgroundColor: INK }} />
                    );
                })}
            </View>
        );
    }

    if (fig.type === "cellgrid") {
        const cw = (width - 8) / fig.cols;
        const ch = (height - 8) / fig.rows;
        return (
            <View style={{ width, height }}>
                {fig.filled.map((on, idx) => (
                    <View
                        key={idx}
                        style={{
                            position: "absolute",
                            left: 4 + (idx % fig.cols) * cw + 2,
                            top: 4 + Math.floor(idx / fig.cols) * ch + 2,
                            width: cw - 4,
                            height: ch - 4,
                            borderRadius: 3,
                            borderWidth: 1.5,
                            borderColor: "#8A94AD",
                            backgroundColor: on ? INK : "transparent",
                        }}
                    />
                ))}
            </View>
        );
    }

    const n = fig.shapes.length;
    const size = Math.min(22, (width - 12) / n);
    return (
        <View style={{ width, height, flexDirection: "row", alignItems: "center", justifyContent: "space-evenly" }}>
            {fig.shapes.map((s, i) => (
                <MaterialCommunityIcons
                    key={i}
                    name={(s.filled ? SHAPE_ICONS[s.form].filled : SHAPE_ICONS[s.form].outline) as any}
                    size={size}
                    color={INK}
                />
            ))}
        </View>
    );
}
