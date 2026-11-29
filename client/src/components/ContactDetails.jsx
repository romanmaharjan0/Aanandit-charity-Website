export default function ContactDetails({ settings }) {
  return (
    <>
      <p>Have a question or want to learn more? We’d love to hear from you.</p>
      <dl>
        <dt>Email</dt>
        <dd><a href={`mailto:${settings.email}`}>{settings.email}</a></dd>
        <dt>Phone</dt>
        <dd><a href={`tel:${settings.phone}`}>{settings.phone}</a></dd>
        <dt>Address</dt>
        <dd>{settings.address}</dd>
      </dl>
    </>
  );
}
