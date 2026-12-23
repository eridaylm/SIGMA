"""
Generate 300 DPI Running Time comparison chart (3 subplots: Best, Average, Worst Case)
from benchmark_report/sigma-benchmark-aka.csv.

Usage:
    pip install pandas matplotlib
    python benchmark_report/generate_grafik_300dpi.py
"""

from pathlib import Path
import pandas as pd
import matplotlib.pyplot as plt

SCRIPT_DIR = Path(__file__).resolve().parent
CSV_PATH = SCRIPT_DIR / "sigma-benchmark-aka.csv"
OUT_PATH = SCRIPT_DIR / "grafik_running_time_sigma.png"

SCENARIOS = [
    ("Best Case", "Best Case (Semua ruas = 100 m)"),
    ("Average Case", "Average Case (Purwokerto, seed 20262027)"),
    ("Worst Case", "Worst Case (Fibonacci 987 & 610)"),
]

COLOR_ITER = "#533afd"
COLOR_REC = "#ea2261"


def main() -> None:
    df = pd.read_csv(CSV_PATH, encoding="utf-8-sig")

    fig, axes = plt.subplots(1, 3, figsize=(15, 4.6), dpi=300)
    fig.patch.set_facecolor("#ffffff")

    for ax, (scenario_key, title) in zip(axes, SCENARIOS):
        sub = df[df["Skenario"] == scenario_key].sort_values("N")
        x = sub["N"]
        y_iter = sub["Iteratif Mean (ms)"]
        y_rec = sub["Rekursif Mean (ms)"]

        ax.plot(
            x,
            y_iter,
            color=COLOR_ITER,
            linewidth=2.2,
            marker="o",
            markersize=4.5,
            markerfacecolor="#ffffff",
            markeredgewidth=1.8,
            label="Iteratif (Sequential Fold)",
        )
        ax.plot(
            x,
            y_rec,
            color=COLOR_REC,
            linewidth=2.2,
            marker="s",
            markersize=4.2,
            markerfacecolor="#ffffff",
            markeredgewidth=1.8,
            label="Rekursif (Divide & Conquer)",
        )

        ax.set_xscale("log")
        ax.set_xticks([1, 10, 100, 1000, 10000])
        ax.get_xaxis().set_major_formatter(
            plt.FuncFormatter(lambda v, _: "1K" if v == 1000 else ("10K" if v == 10000 else f"{int(v)}"))
        )
        ax.set_title(title, fontsize=10.5, fontweight="bold", color="#0d253d", pad=10)
        ax.set_xlabel("Ukuran Input N (Skala Logaritmik)", fontsize=9, color="#475569")
        ax.set_ylabel("Running Time Mean (ms)", fontsize=9, color="#475569")
        ax.grid(True, which="major", linestyle="--", linewidth=0.6, color="#e3e8ee")
        ax.set_axisbelow(True)
        ax.spines["top"].set_visible(False)
        ax.spines["right"].set_visible(False)
        ax.spines["left"].set_color("#c9d3df")
        ax.spines["bottom"].set_color("#c9d3df")
        ax.tick_params(labelsize=8.5, colors="#475569")
        ax.legend(fontsize=8, frameon=True, facecolor="#ffffff", edgecolor="#e3e8ee", loc="upper left")

    fig.suptitle(
        "Perbandingan Running Time Empiris SIGMA: Iteratif vs Rekursif (Pure GCD, Tanpa Early Exit)",
        fontsize=12.5,
        fontweight="bold",
        color="#0d253d",
        y=0.99,
    )
    plt.tight_layout(rect=[0, 0, 1, 0.94])
    fig.savefig(OUT_PATH, dpi=300, facecolor="#ffffff")
    plt.close(fig)
    print(f"Saved: {OUT_PATH}")


if __name__ == "__main__":
    main()
