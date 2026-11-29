// Same markup as ASP.NET's validation summary, so the existing CSS applies.
export default function Errors({ errors }) {
  if (!errors?.length) return null;
  return (
    <div className="validation" role="alert">
      <ul>{errors.map((e) => <li key={e}>{e}</li>)}</ul>
    </div>
  );
}
