import React, { useEffect, useMemo } from "react";
import "@/assets/css/components/commentComponent.scss";

interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  avatar?: string;
}

interface CommentInputProps {
  author: string;
  // comment: string;
  // setCommentDataState: (comment: string) => void;
  setCommentDataState: React.Dispatch<React.SetStateAction<string | undefined>>;
  // onSubmit: () => void;
  // onCancel: () => void;
  previousComments?: Comment[];
  title?: string;
  timestamp?: string;
  initialComment?: string;
  avatar?: string;
  placeholder?: string;
  disabled?: boolean;
  noMarginTop?: boolean;
}

const CommentInput: React.FC<CommentInputProps> = React.memo(({
  author,
  // comment,
  setCommentDataState,
  // title = "Comments",
  timestamp,
  initialComment,
  placeholder = "Write your comment here...",
  disabled = false,
  noMarginTop,
}) => {
  // Memoize the change handler to prevent unnecessary re-renders
  interface CommentChangeEvent extends React.ChangeEvent<HTMLTextAreaElement> {}

  const handleCommentChange = (e: CommentChangeEvent) => {
    e.preventDefault();
    // Update the comment state using the provided setter function
    setCommentDataState(e.target.value);
  };

  useEffect(()=>{
    console.log('initialComment',initialComment);
    
    if (typeof initialComment === "string" && initialComment.length > 0) {
      setCommentDataState(initialComment);
    }
  },[])

  // Memoize avatar letter calculation
  const avatarLetter = useMemo(() => {
    try {
      const email = localStorage.getItem("email") || "";
      return email.charAt(0)?.toUpperCase() || "H";
    } catch {
      return "H";
    }
  }, []);

  // Memoize timestamp to prevent recalculation on every render
  const displayTimestamp = useMemo(() => {
    return timestamp || new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [timestamp]);

  return (
    <div className="comment_input">
      {/* <div className="comment_input__header">
        <h3 className="comment_input__title">{title}</h3>
      </div> */}

      <div className={`comment_input__item ${noMarginTop ?"": 'MT20'}`}>
        <div className="comment_input__header-info">
          <div className="comment_input__author-info">
            <div className="comment_input__avatar DF JCC AIC comment_name_logo">
              {avatarLetter}
            </div>
            <span className="comment_input__author-name">{author}</span>
          </div>
          <span className="comment_input__timestamp">{displayTimestamp}</span>
        </div>

        <div className="comment_input__textarea-wrapper">
          <textarea
            className="comment_input__textarea"
            value={initialComment}
            onChange={handleCommentChange}
            placeholder={placeholder}
            rows={1}
            name="commentInput"
            disabled={disabled}
            spellCheck={false}
          />
        </div>


      </div>
    </div>
  );
});

CommentInput.displayName = 'CommentInput';

export default CommentInput;