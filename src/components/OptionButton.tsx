import type { GameOption } from "@/utils/generateOptions";
import "./OptionButton.css";

interface OptionButtonProps {
  option: GameOption;
  isSelected: boolean;
  isAnswered: boolean;
  onClick: () => void;
}

export const OptionButton = ({ option, isSelected, isAnswered, onClick }: OptionButtonProps) => {
  const getClassName = () => {
    let classes = "option-button";

    if (isAnswered) {
      if (option.isCorrect) {
        classes += " correct";
      } else if (isSelected && !option.isCorrect) {
        classes += " incorrect";
      } else {
        classes += " disabled";
      }
    } else if (isSelected) {
      classes += " selected";
    }

    return classes;
  };

  return (
    <button
      className={getClassName()}
      onClick={onClick}
      disabled={isAnswered}
      type="button"
    >
      <span className="option-text">{option.definition}</span>
    </button>
  );
};
