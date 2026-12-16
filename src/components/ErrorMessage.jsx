export default function ErrorMessage({ message }) {
  return <div className="alert" role="alert">{message || "Something went wrong. Please try again."}</div>;
}
