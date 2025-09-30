import React from "react";
import "@/assets/css/components/loader.scss";

interface SpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  color?: "primary" | "secondary" | "accent";
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
  size = "md",
  color = "primary",
  className = "",
}) => {
  const styles = {
    spinner: {
      display: "inline-block",
      width:
        size === "sm"
          ? "16px"
          : size === "md"
          ? "32px"
          : size === "lg"
          ? "48px"
          : "64px",
      height:
        size === "sm"
          ? "16px"
          : size === "md"
          ? "32px"
          : size === "lg"
          ? "48px"
          : "64px",
    },
    spinnerRing: {
      width: "100%",
      height: "100%",
      borderRadius: "50%",
      border: "2px solid transparent",
      borderTopColor:
        color === "primary"
          ? "#1890ff"
          : color === "secondary"
          ? "#722ed1"
          : "#52c41a",
      animation: "spin 1s linear infinite",
    },
  };

  return (
    <div style={styles.spinner} className={className}>
      <div style={styles.spinnerRing} />
    </div>
  );
};

export const PulseLoader: React.FC<SpinnerProps> = ({
  size = "md",
  color = "primary",
  className = "",
}) => {
  const dotSize =
    size === "sm"
      ? "8px"
      : size === "md"
      ? "12px"
      : size === "lg"
      ? "16px"
      : "20px";
  const dotColor =
    color === "primary"
      ? "#4c74f7ff"
      : color === "secondary"
      ? "#722ed1"
      : "#52c41a";

  const styles = {
    container: {
      display: "flex",
      alignItems: "center",
      gap: "4px",
    },
    dot: {
      width: dotSize,
      height: dotSize,
      borderRadius: "50%",
      backgroundColor: dotColor,
      animation: "pulse 1.4s ease-in-out infinite both",
    },
    dot1: {
      animationDelay: "0s",
    },
    dot2: {
      animationDelay: "0.2s",
    },
    dot3: {
      animationDelay: "0.4s",
    },
  };

  return (
    <div className="H100 DF JCC AIC">
      <div style={styles.container} className={className}>
        <div style={{ ...styles.dot, ...styles.dot1 }} />
        <div style={{ ...styles.dot, ...styles.dot2 }} />
        <div style={{ ...styles.dot, ...styles.dot3 }} />
      </div>
    </div>
  );
};

export const RingLoader: React.FC<SpinnerProps> = ({
  size = "md",
  color = "primary",
  className = "",
}) => {
  const ringSize =
    size === "sm"
      ? "24px"
      : size === "md"
      ? "40px"
      : size === "lg"
      ? "56px"
      : "80px";
  const ringColor =
    color === "primary"
      ? "#1890ff"
      : color === "secondary"
      ? "#722ed1"
      : "#52c41a";

  const styles = {
    container: {
      width: ringSize,
      height: ringSize,
      position: "relative" as const,
    },
    ring: {
      width: "100%",
      height: "100%",
      borderRadius: "50%",
      border: "3px solid rgba(255, 255, 255, 0.1)",
      borderTopColor: ringColor,
      animation: "spin 1s linear infinite",
    },
  };

  return (
    <div style={styles.container} className={className}>
      <div style={styles.ring} />
    </div>
  );
};

export const DotsLoader: React.FC<SpinnerProps> = ({
  size = "md",
  color = "primary",
  className = "",
}) => {
  const dotSize =
    size === "sm"
      ? "6px"
      : size === "md"
      ? "8px"
      : size === "lg"
      ? "10px"
      : "12px";
  const dotColor =
    color === "primary"
      ? "#1890ff"
      : color === "secondary"
      ? "#722ed1"
      : "#52c41a";

  const styles = {
    container: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "2px",
    },
    dot: {
      width: dotSize,
      height: dotSize,
      borderRadius: "50%",
      backgroundColor: dotColor,
      animation: "bounce 1.4s ease-in-out infinite both",
    },
  };

  return (
    <div style={styles.container} className={className}>
      <div style={{ ...styles.dot, animationDelay: "0s" }} />
      <div style={{ ...styles.dot, animationDelay: "0.16s" }} />
      <div style={{ ...styles.dot, animationDelay: "0.32s" }} />
      <div style={{ ...styles.dot, animationDelay: "0.48s" }} />
    </div>
  );
};

