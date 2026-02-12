export default function MessageBanner({ message, variant = "success" }) {
    if (!message) {
        return null;
    }

    const className =
        variant === "error" ? "status-banner status-error" : "status-banner status-success";

    return <div className={className}>{message}</div>;
}
