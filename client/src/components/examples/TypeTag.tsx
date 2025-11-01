import TypeTag from '../TypeTag';

export default function TypeTagExample() {
  return (
    <div className="flex gap-2">
      <TypeTag type="feature" />
      <TypeTag type="bug" />
      <TypeTag type="ux" />
    </div>
  );
}
