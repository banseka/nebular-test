interface InlineErrorProps {
  message: string;
}

export function InlineError({ message }: InlineErrorProps) {
  return (
    <p className="rounded-md border border-rust/30 bg-rust/10 px-3 py-2 text-sm font-semibold text-rust">
      {message}
    </p>
  );
}
