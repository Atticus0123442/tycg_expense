import Swal from 'sweetalert2';

function showErrorAlert(errorMsg) {
  Swal.fire({
    title: '錯誤',
    text: errorMsg,
    icon: 'error',
    confirmButtonText: '確定'
  });
}

function loading(flag = true) {
  let closeFlag = flag;
  if (closeFlag) {
    return Swal.fire({
      title: '資料處理中...',
      // html: '請稍後',
      didOpen: () => Swal.showLoading(),
      allowOutsideClick: () => !Swal.isLoading()
    });
  } else {
    Swal.close();
  }
}

export { showErrorAlert, loading };
