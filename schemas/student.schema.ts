
import * as yup from "yup";

export const studentSchema = yup.object({
  studentCode: yup
    .string()
    .trim()
    .required("Vui lòng nhập mã sinh viên"),

  fullName: yup
    .string()
    .trim()
    .required("Vui lòng nhập họ và tên")
    .min(2, "Họ và tên phải có ít nhất 2 ký tự")
    .max(100, "Họ và tên không được vượt quá 100 ký tự"),

  email: yup
    .string()
    .trim()
    .required("Vui lòng nhập email")
    .email("Email không đúng định dạng"),

  phone: yup
    .string()
    .trim()
    .required("Vui lòng nhập số điện thoại")
    .matches(
      /^(0|\+84)[0-9]{9}$/,
      "Số điện thoại không hợp lệ",
    ),

  dateOfBirth: yup
    .string()
    .required("Vui lòng chọn ngày sinh")
    .matches(
      /^\d{4}-\d{2}-\d{2}$/,
      "Ngày sinh không đúng định dạng",
    )
   .test(
    "valid-date",
    "Ngày sinh không hợp lệ",
    (value) => {
        if (!value) return true;

        const [year, month, day] = value.split("-").map(Number);

        const date = new Date(year, month - 1, day);

        return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
        );
    },
    )
    .test(
    "not-in-future",
    "Ngày sinh không được ở tương lai",
    (value) => {
        if (!value) return true;

        const [year, month, day] = value.split("-").map(Number);

        const birthDate = new Date(year, month - 1, day);
        const today = new Date();

        today.setHours(0, 0, 0, 0);

        return birthDate <= today;
    },
    ),
  gender: yup
    .string()
    .oneOf(["Nam", "Nữ", "Khác"], "Giới tính không hợp lệ")
    .required("Vui lòng chọn giới tính"),

  address: yup
    .string()
    .trim()
    .required("Vui lòng nhập địa chỉ")
    .max(255, "Địa chỉ không được vượt quá 255 ký tự"),

  status: yup
    .string()
    .oneOf(
      ["studying", "graduated", "suspended"],
      "Trạng thái không hợp lệ",
    )
    .required("Vui lòng chọn trạng thái"),
});
export type StudentFormValues = yup.InferType<
  typeof studentSchema
>;