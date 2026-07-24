import React from "react";
import {
  ActivityIndicator,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

const toneStyles = {
  green: {
    header: "bg-emerald-700",
    icon: "#047857",
    button: "bg-emerald-700",
    buttonText: "text-white",
    soft: "bg-emerald-50 border-emerald-200",
    softText: "text-emerald-800",
  },
  blue: {
    header: "bg-sky-700",
    icon: "#0369a1",
    button: "bg-sky-700",
    buttonText: "text-white",
    soft: "bg-sky-50 border-sky-200",
    softText: "text-sky-800",
  },
  amber: {
    header: "bg-amber-700",
    icon: "#b45309",
    button: "bg-amber-600",
    buttonText: "text-white",
    soft: "bg-amber-50 border-amber-200",
    softText: "text-amber-800",
  },
  red: {
    header: "bg-red-700",
    icon: "#b91c1c",
    button: "bg-red-700",
    buttonText: "text-white",
    soft: "bg-red-50 border-red-200",
    softText: "text-red-800",
  },
  slate: {
    header: "bg-slate-800",
    icon: "#475569",
    button: "bg-slate-700",
    buttonText: "text-white",
    soft: "bg-slate-100 border-slate-200",
    softText: "text-slate-700",
  },
};

export type AppTone = keyof typeof toneStyles;

export function ScreenHeader({
  title,
  subtitle,
  icon,
  tone = "green",
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  tone?: AppTone;
  children?: React.ReactNode;
}) {
  const styles = toneStyles[tone];

  return (
    <View className={`${styles.header} px-6 pb-6 pt-10`}>
      <View className="flex-row items-center">
        {icon && (
          <View className="mr-4 h-12 w-12 items-center justify-center rounded-xl bg-white/15">
            <Ionicons name={icon} size={24} color="#fff" />
          </View>
        )}
        <View className="flex-1">
          {subtitle && (
            <Text className="mb-1 text-sm font-medium text-white/75">
              {subtitle}
            </Text>
          )}
          <Text className="text-2xl font-bold text-white">{title}</Text>
        </View>
      </View>
      {children && <View className="mt-5">{children}</View>}
    </View>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <View className={`mb-4 rounded-xl border border-slate-200 bg-white p-5 ${className}`}>
      {children}
    </View>
  );
}

export function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View className="mb-4">
      <Text className="text-lg font-bold text-slate-900">{title}</Text>
      {subtitle && <Text className="mt-1 text-sm text-slate-500">{subtitle}</Text>}
    </View>
  );
}

export function AppButton({
  title,
  icon,
  tone = "green",
  variant = "solid",
  disabled,
  loading,
  className = "",
  ...props
}: TouchableOpacityProps & {
  title: string;
  icon?: IconName;
  tone?: AppTone;
  variant?: "solid" | "soft";
  loading?: boolean;
  className?: string;
}) {
  const styles = toneStyles[tone];
  const bg =
    disabled || loading
      ? "bg-slate-300"
      : variant === "soft"
        ? `${styles.soft} border`
        : styles.button;
  const text =
    disabled || loading
      ? "text-slate-500"
      : variant === "soft"
        ? styles.softText
        : styles.buttonText;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled || loading}
      className={`min-h-12 flex-row items-center justify-center rounded-xl px-4 py-3 ${bg} ${className}`}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        icon && (
          <Ionicons
            name={icon}
            size={18}
            color={variant === "soft" ? styles.icon : "#fff"}
            style={{ marginRight: 8 }}
          />
        )
      )}
      <Text className={`text-base font-semibold ${text}`}>
        {loading ? "Procesando..." : title}
      </Text>
    </TouchableOpacity>
  );
}

export function TextField({
  label,
  className = "",
  ...props
}: TextInputProps & {
  label: string;
  className?: string;
}) {
  return (
    <View className="mb-4">
      <Text className="mb-2 text-sm font-semibold text-slate-700">{label}</Text>
      <TextInput
        placeholderTextColor="#94a3b8"
        className={`rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-base text-slate-900 ${className}`}
        {...props}
      />
    </View>
  );
}

export function StatusBadge({
  label,
  tone = "green",
}: {
  label: string;
  tone?: AppTone;
}) {
  const styles = toneStyles[tone];
  return (
    <View className={`self-start rounded-full border px-3 py-1 ${styles.soft}`}>
      <Text className={`text-xs font-bold ${styles.softText}`}>{label}</Text>
    </View>
  );
}

export function InfoBox({
  title,
  text,
  tone = "blue",
  icon = "information-circle-outline",
}: {
  title: string;
  text: string;
  tone?: AppTone;
  icon?: IconName;
}) {
  const styles = toneStyles[tone];
  return (
    <View className={`mb-4 flex-row rounded-xl border p-4 ${styles.soft}`}>
      <Ionicons name={icon} size={20} color={styles.icon} style={{ marginRight: 10 }} />
      <View className="flex-1">
        <Text className={`mb-1 text-sm font-bold ${styles.softText}`}>{title}</Text>
        <Text className={`text-xs leading-5 ${styles.softText}`}>{text}</Text>
      </View>
    </View>
  );
}

export function EmptyState({
  title,
  text,
  icon = "file-tray-outline",
}: {
  title: string;
  text?: string;
  icon?: IconName;
}) {
  return (
    <Card className="items-center py-8">
      <Ionicons name={icon} size={36} color="#64748b" />
      <Text className="mt-3 text-center text-base font-bold text-slate-800">{title}</Text>
      {text && <Text className="mt-1 text-center text-sm text-slate-500">{text}</Text>}
    </Card>
  );
}

export function FlowSteps({
  currentStep,
  steps,
}: {
  currentStep: number;
  steps: string[];
}) {
  return (
    <View className="mb-5 rounded-xl border border-slate-200 bg-white p-4">
      <View className="flex-row items-center">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isDone = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;

          return (
            <React.Fragment key={step}>
              <View className="items-center">
                <View
                  className={`h-8 w-8 items-center justify-center rounded-full ${
                    isDone || isCurrent ? "bg-emerald-700" : "bg-slate-200"
                  }`}
                >
                  {isDone ? (
                    <Ionicons name="checkmark" size={16} color="#fff" />
                  ) : (
                    <Text
                      className={`text-xs font-bold ${
                        isCurrent ? "text-white" : "text-slate-500"
                      }`}
                    >
                      {stepNumber}
                    </Text>
                  )}
                </View>
                <Text
                  className={`mt-2 max-w-20 text-center text-xs font-semibold ${
                    isCurrent ? "text-emerald-800" : "text-slate-500"
                  }`}
                >
                  {step}
                </Text>
              </View>
              {index < steps.length - 1 && (
                <View
                  className={`mx-2 h-px flex-1 ${
                    stepNumber < currentStep ? "bg-emerald-700" : "bg-slate-200"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

export function MetricCard({
  label,
  value,
  tone = "green",
}: {
  label: string;
  value: number | string;
  tone?: AppTone;
}) {
  const styles = toneStyles[tone];

  return (
    <View className={`flex-1 rounded-xl border p-4 ${styles.soft}`}>
      <Text className={`text-xs font-semibold uppercase ${styles.softText}`}>{label}</Text>
      <Text className="mt-2 text-2xl font-bold text-slate-900">{value}</Text>
    </View>
  );
}
