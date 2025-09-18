import { AnimatePresence, motion } from "framer-motion";
import img from "../../Assets/circle & rectangle (1).svg";
import { useLocation } from "react-router-dom";

export default function SharedBackgroundImage() {
  const location = useLocation();

  const isLogin = location.pathname === "/login";
  const isResetOrConfirmOrcreat =
    location.pathname === "/restpassword" ||
    location.pathname === "/confarmPassword" ||
    location.pathname === "/creatnewPassword";

  return (
    <AnimatePresence mode="wait">
      {(isLogin || isResetOrConfirmOrcreat) && (
        <motion.img
          key="shared-image"
          src={img}
          alt="shared background"
          layoutId="shared-image"
          initial={{
            x: isLogin ? -500 : 500,
            opacity: 0,
          }}
          animate={{
            x: 0,
            opacity: 1,
          }}
          exit={{
            x: isLogin ? 500 : -500,
            opacity: 0,
          }}
          transition={{
            duration: 1.5,
            ease: "easeInOut",
          }}
          style={{
            position: "fixed",
            height: "120%",
            top: "-80px",
            left: isLogin ? "-130px" : "auto",
            right: isResetOrConfirmOrcreat ? "-130px" : "auto",
            zIndex: 1,
          }}
        />
      )}
    </AnimatePresence>
  );
}
