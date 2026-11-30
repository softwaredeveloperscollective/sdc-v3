import { useEffect, Fragment, useState, useRef } from "react";
import QRCode from "qrcode";
import { Dialog, Transition } from "@headlessui/react";

type Props = {
  link: string;
};

const QRCodeButton: React.FC<Props> = (props) => {
  const [svg, setSvg] = useState<string>("");
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const cancelButtonRef = useRef(null);

  useEffect(() => {
    const generateQRCode = async () => {
      try {
        const qrCodeSvg = await QRCode.toString(props.link, { type: "svg" });
        setSvg(qrCodeSvg);
      } catch (error) {
        console.error("Error generating QR code:", error);
      }
    };

    void generateQRCode();
  }, [props.link]);

  const toggle = () => {
    setIsOpen((prevState) => !prevState);
  };
  return (
    <>
      <Transition.Root show={isOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-10"
          initialFocus={cancelButtonRef}
          onClose={setIsOpen}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
          </Transition.Child>

          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6">
                  <Dialog.Title className="text-xl font-bold text-slate-900">
                    Share this event
                  </Dialog.Title>
                  <p className="mt-2 text-sm text-slate-600">
                    Scan this QR code to open the event page.
                  </p>
                  <div
                    className="w-42"
                    dangerouslySetInnerHTML={{ __html: svg }}
                  ></div>
                  <button
                    type="button"
                    ref={cancelButtonRef}
                    onClick={() => setIsOpen(false)}
                    className="mt-4 w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    Close
                  </button>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      <button
        type="button"
        aria-label="Show event QR code"
        title="Share this event"
        dangerouslySetInnerHTML={{ __html: svg }}
        className="w-36 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-white p-2 sm:w-44 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-300"
        onClick={() => toggle()}
      />
    </>
  );
};

export default QRCodeButton;
